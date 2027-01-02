#!/usr/bin/env python3
# ============================================================================
# tools/openrouter-proxy/main.py — Proxy local para rotação/failover de API Keys do OpenRouter
#
# Funcionamento:
#  - Carrega múltiplas API Keys do OpenRouter (variável OPENROUTER_API_KEYS
#    separadas por vírgula, ou OPENROUTER_API_KEY_1..N).
#  - Encaminha requisições HTTP para o OpenRouter, rotacionando automaticamente
#      entre as chaves quando uma expira (401/403), atinge cota (402),
#      rate limit (429) ou erro de rede/5xx (failover).
#  - Suporta streaming (SSE / text/event-stream) verificando o status ANTES
#      de iniciar o stream, permitindo failover transparente.
#  - Endpoints: GET /health, POST /admin/reset, catch-all /{path:path}.
# ============================================================================
import asyncio
import logging
import os
import time
from enum import Enum
from typing import Any, Dict, List, Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

load_dotenv()

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("openrouter-proxy")

# ---------------------------------------------------------------------------
# Configuração
# ---------------------------------------------------------------------------
OPENROUTER_BASE_URL = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api").rstrip("/")
PROXY_HOST = os.getenv("PROXY_HOST", "127.0.0.1")
PROXY_PORT = int(os.getenv("PROXY_PORT", "4000"))
COOLDOWN_SECONDS = int(os.getenv("COOLDOWN_SECONDS", "60"))
REQUEST_TIMEOUT_SECONDS = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "120"))

RAW_KEYS = os.getenv("OPENROUTER_API_KEYS", "")

# Também suporta OPENROUTER_API_KEY_1, _2, _3...
EXTRA_KEYS: List[str] = []
for i in range(1, 10):
    v = os.getenv(f"OPENROUTER_API_KEY_{i}")
    if v:
        EXTRA_KEYS.append(v)


def _parse_keys(raw: str) -> List[str]:
    if not raw:
        return []
    return [k.strip() for k in raw.split(",") if k.strip()]


ALL_KEYS = _parse_keys(RAW_KEYS) + EXTRA_KEYS

if not ALL_KEYS:
    logger.critical(
        "Nenhuma API Key do OpenRouter encontrada. Defina OPENROUTER_API_KEYS "
        "(ou OPENROUTER_API_KEY_1..N) no .env"
    )
    raise SystemExit(1)

logger.info("Proxy iniciado com %d chave(s) do OpenRouter.", len(ALL_KEYS))


# ---------------------------------------------------------------------------
# Modelo de estado de cada chave
# ---------------------------------------------------------------------------
class KeyState(str, Enum):
    ACTIVE = "active"
    COOLDOWN = "cooldown"
    DISABLED = "disabled"


class KeyInfo:
    def __init__(self, index: int, key: str):
        self.index = index
        self.key = key
        self.state = KeyState.ACTIVE
        self.cooldown_until: float = 0.0
        self.disabled_reason: Optional[str] = None
        self.disabled_at: Optional[float] = None
        self.use_count = 0
        self.error_count = 0

    @property
    def label(self) -> str:
        """Rótulo curto para logs / health (nunca exibe a chave completa)."""
        return f"Key #{self.index + 1} (...{self.key[-4:]})"

    @property
    def is_available(self) -> bool:
        if self.state == KeyState.ACTIVE:
            return True
        if self.state == KeyState.COOLDOWN and time.time() >= self.cooldown_until:
            self.state = KeyState.ACTIVE
            self.cooldown_until = 0.0
            return True
        return False

    def mark_disabled(self, reason: str) -> None:
        self.state = KeyState.DISABLED
        self.disabled_reason = reason
        self.disabled_at = time.time()
        self.error_count += 1
        logger.warning("%s desativada: %s", self.label, reason)

    def mark_cooldown(self, seconds: int) -> None:
        self.state = KeyState.COOLDOWN
        self.cooldown_until = time.time() + seconds
        self.error_count += 1
        logger.warning("%s em cooldown por %ds", self.label, seconds)

    def record_success(self) -> None:
        self.use_count += 1


KEYS: List[KeyInfo] = [KeyInfo(i, k) for i, k in enumerate(ALL_KEYS)]


def select_key() -> Optional[KeyInfo]:
    """Escolhe a primeira chave disponível (active ou cooldown expirado)."""
    for k in KEYS:
        if k.is_available:
            return k
    return None


def all_disabled() -> bool:
    return all(k.state == KeyState.DISABLED for k in KEYS)


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------
app = FastAPI(title="OpenRouter Proxy", version="1.0.0")

# CORS restrito a origens locais (proxy de desenvolvimento local apenas)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
    allow_headers=["*"],
)

# Headers hop-by-hop que NÃO devem ser repassados (RFC 7230)
HOP_BY_HOP = {
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "transfer-encoding",
    "upgrade",
}


def _clean_headers(headers: Dict[str, str], new_auth: Optional[str] = None) -> Dict[str, str]:
    out: Dict[str, str] = {}
    for k, v in headers.items():
        kl = k.lower()
        if kl in HOP_BY_HOP:
            continue
        if kl == "content-length":
            continue
        if kl == "host":
            continue
        if kl == "authorization" and new_auth is not None:
            out[k] = new_auth
            continue
        out[k] = v
    if new_auth is not None and "authorization" not in {k.lower() for k in out}:
        out["Authorization"] = new_auth
    return out


@app.get("/health")
async def health():
    keys_info = []
    for k in KEYS:
        keys_info.append(
            {
                "label": k.label,
                "state": k.state.value,
                "reason": k.disabled_reason,
                "cooldown_until": k.cooldown_until if k.state == KeyState.COOLDOWN else None,
                "use_count": k.use_count,
                "error_count": k.error_count,
            }
        )
    active_count = sum(1 for k in KEYS if k.is_available)
    return JSONResponse(
        {
            "status": "ok" if active_count > 0 else "degraded",
            "active_keys": active_count,
            "total_keys": len(KEYS),
            "keys": keys_info,
        }
    )


@app.post("/admin/reset")
async def admin_reset(request: Request):
    """Reativa chaves desativadas (apenas localhost)."""
    client_host = request.client.host if request.client else ""
    if client_host not in ("127.0.0.1", "::1", "localhost"):
        raise HTTPException(status_code=403, detail="Acesso restrito a localhost")
    for k in KEYS:
        if k.state == KeyState.DISABLED:
            k.state = KeyState.ACTIVE
            k.disabled_reason = None
            k.disabled_at = None
            logger.info("%s reativada via /admin/reset", k.label)
    return JSONResponse({"status": "ok", "message": "Chaves desativadas reativadas"})


@app.api_route("/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"])
async def proxy(request: Request, path: str):
    key = select_key()
    if key is None:
        # Todas as chaves estão desativadas
        detail = {
            "error": "todas_as_chaves_desativadas",
            "keys": [
                {
                    "label": k.label,
                    "state": k.state.value,
                    "reason": k.disabled_reason,
                }
                for k in KEYS
            ],
        }
        return JSONResponse(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content=detail)

    target_url = f"{OPENROUTER_BASE_URL}/{path}"
    query = str(request.url.query)
    if query:
        target_url += f"?{query}"

    headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")

    body = await request.body()

    # Tentar com a chave selecionada, com failover para as demais em caso de erro
    last_error: Optional[str] = None
    for attempt in range(len(KEYS)):
        if not key.is_available:
            # Tenta encontrar outra chave disponível
            key = select_key()
            if key is None:
                break
            headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")

        try:
            # Cria um cliente que viverá enquanto o stream for consumido.
            client = httpx.AsyncClient(timeout=REQUEST_TIMEOUT_SECONDS)

            # Abre a resposta de streaming e verifica o status ANTES de criar
            # o StreamingResponse, permitindo failover transparente em
            # 401/402/403/429/5xx.
            #
            # Nota: client.stream() retorna um async context manager; entra-lo
            # manualmente (__aenter__) mantém a resposta aberta enquanto o
            # FastAPI consome o stream. O fechamento é tratado pelo gerador
            # abaixo no bloco finally.
            stream_cm = client.stream(
                request.method,
                target_url,
                headers=headers,
                content=body if request.method in ("POST", "PUT", "PATCH") else None,
            )
            resp = await stream_cm.__aenter__()

            # ----- Verificações de status (antes de abrir o stream) -----
            if resp.status_code in (401, 403):
                key.mark_disabled("401/403 - chave expirada ou inválida")
                await stream_cm.__aexit__(None, None, None)
                await client.aclose()
                key = select_key()
                if key is None:
                    break
                headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")
                continue
            if resp.status_code == 402:
                key.mark_disabled("402 - sem créditos / cota zerada")
                await stream_cm.__aexit__(None, None, None)
                await client.aclose()
                key = select_key()
                if key is None:
                    break
                headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")
                continue
            if resp.status_code == 429:
                retry_after = resp.headers.get("retry-after")
                cooldown = int(retry_after) if retry_after and retry_after.isdigit() else COOLDOWN_SECONDS
                key.mark_cooldown(cooldown)
                await stream_cm.__aexit__(None, None, None)
                await client.aclose()
                key = select_key()
                if key is None:
                    break
                headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")
                continue
            if resp.status_code >= 500:
                # Failover temporário (não desativa permanentemente)
                key.error_count += 1
                await stream_cm.__aexit__(None, None, None)
                await client.aclose()
                key = select_key()
                if key is None:
                    # Todas falharam, retornar o último erro 5xx
                    return JSONResponse(
                        status_code=resp.status_code,
                        content={
                            "error": "todas_as_chaves_falharam_5xx",
                            "detail": "",
                        },
                    )
                headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")
                continue

            # ----- Sucesso: streaming -----
            key.record_success()

            async def gen(cli: httpx.AsyncClient, r: httpx.Response, cm_):
                try:
                    async for chunk in r.aiter_bytes():
                        yield chunk
                finally:
                    await r.aclose()
                    await cm_.__aexit__(None, None, None)
                    await cli.aclose()

            return StreamingResponse(
                gen(client, resp, stream_cm),
                status_code=resp.status_code,
                headers=dict(resp.headers),
            )

        except (httpx.TimeoutException, httpx.ConnectError, httpx.RequestError) as exc:
            key.error_count += 1
            last_error = str(exc)
            logger.warning("%s erro de rede/timeout: %s", key.label, exc)
            key = select_key()
            if key is None:
                break
            headers = _clean_headers(dict(request.headers), new_auth=f"Bearer {key.key}")
            continue

    # Se chegou aqui, todas as chaves falharam
    detail = {
        "error": "todas_as_chaves_falharam",
        "last_error": last_error,
        "keys": [
            {
                "label": k.label,
                "state": k.state.value,
                "reason": k.disabled_reason,
                "error_count": k.error_count,
            }
            for k in KEYS
        ],
    }
    return JSONResponse(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content=detail)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=PROXY_HOST, port=PROXY_PORT)
