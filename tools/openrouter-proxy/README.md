# OpenRouter Proxy — FEAT-16

Proxy local que gerencia automaticamente rotação e failover entre múltiplas
API Keys do OpenRouter, permitindo usar o Claude Code com modelos gratuitos
(`:free`) sem atingir o limite de uma única conta.

## Estrutura

```
tools/openrouter-proxy/
├── main.py              # Aplicação FastAPI com httpx.AsyncClient e streaming SSE
├── requirements.txt     # Dependências mínimas e fixadas
├── .env.example         # Template de variáveis de ambiente (sem segredos)
├── README.md            # Este arquivo
└── .venv/               # Ambiente virtual (não versionado)
```

## Instalação

1. Crie e ative um ambiente virtual:

```bash
cd tools/openrouter-proxy
python3 -m venv .venv
source .venv/bin/activate   # Linux/macOS
# ou .venv\Scripts\activate  # Windows
```

2. Instale as dependências:

```bash
pip install -r requirements.txt
```

3. Configure as chaves:

```bash
cp .env.example .env
# Edite .env e preencha OPENROUTER_API_KEYS com suas chaves reais
```

## Execução

```bash
uvicorn main:app --host 127.0.0.1 --port 4000
```

O proxy fica disponível em `http://127.0.0.1:4000`.

## Endpoints

- `GET /health` — status geral, chave ativa e lista das chaves (mascaradas).
- `POST /admin/reset` — reativa chaves `disabled` após renovação manual.
- `/{path:path}` — encaminha qualquer requisição para o OpenRouter com rotação automática.

## Como usar com o Claude Code

Defina `ANTHROPIC_BASE_URL` para apontar ao proxy e `ANTHROPIC_AUTH_TOKEN` para qualquer chave
válida (o proxy gerencia a rotação internamente):

```bash
export ANTHROPIC_BASE_URL=http://127.0.0.1:4000
export ANTHROPIC_AUTH_TOKEN=sk-or-v1-qualquer-coisa
```

## Regras de rotação

| HTTP | Ação |
|------|------|
| 401 / 403 | Chave marcada `disabled`, tenta a próxima imediatamente |
| 402 | Chave marcada `disabled` (sem créditos), tenta a próxima |
| 429 | Chave coloca em `cooldown` (Retry-After ou COOLDOWN_SECONDS), tenta a próxima |
| 5xx / timeout / erro de conexão | Failover para a próxima chave naquela requisição (não desativa) |

Quando todas as chaves falham, retorna HTTP `503` com resumo do motivo de cada chave.

## Segurança

- Nunca exibe o valor completo de uma chave (apenas rótulo e sufixo mascarado).
- O arquivo `.env` NÃO é versionado (está no `.gitignore`).
- O ambiente virtual `.venv/` e `__pycache__/` também não são versionados.
