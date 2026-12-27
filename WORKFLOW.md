# Workflow de Desenvolvimento — Branches, Pull Requests e Releases

Guia oficial de fluxo de branches, Pull Requests (Squash and merge), cherry-pick e releases do repositório.

## Diagrama do Fluxo de Desenvolvimento

![Workflow de Desenvolvimento — Spec Kit Guide](https://raw.githubusercontent.com/idelfrides/portfolio-assets/main/spec3kit_assets/workflow_dev_portal_spec3kit_v2.png)

Diagrama oficial hospedado no repositório de ativos externos `portfolio-assets`.

 
 ---

## Regras Gerais e Completas de Desenvolvimento (com exemplos)

- **Fluxo completo de Git (branches, commits, PRs, releases, hotfix, SemVer e rollback):** consulte [`docs/GIT_DEV_WORKFLOW.md`](./docs/GIT_DEV_WORKFLOW.md).


---
## Proxy Local OpenRouter e Rotação Automática de API Keys (FEAT-16)

![Claude Code & OpenRouter Proxy Architecture](https://raw.githubusercontent.com/idelfrides/portfolio-assets/main/spec3kit_assets/claude-code-openrouter-proxy-architecture.png)

### Visão geral e fluxo ponta a ponta

O fluxo conecta o Claude Code à OpenRouter através de um proxy local em FastAPI, com rotação automática de API keys com base no status HTTP retornado:

1. **Fish Shell (`~/.config/fish/config.fish`):** a função `claude` verifica `http://127.0.0.1:4000/health`; se o proxy não estiver rodando, inicia `tools/openrouter-proxy/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 4000` em segundo plano (`nohup` + `disown`) e aguarda até 5s pelo healthcheck.
2. **Claude Code:** recebe `ANTHROPIC_BASE_URL="http://127.0.0.1:4000"` e `ANTHROPIC_AUTH_TOKEN` (placeholder) diretamente na execução de `command claude $argv` (sem `env` antes do builtin `command` no Fish), pulando a tela de login.
3. **Proxy Local (`tools/openrouter-proxy/`, FastAPI + httpx):** intercepta as requisições HTTP, descarta o token placeholder e injeta a chave real ativa do arquivo `.env`.
4. **Rotação e Failover automático por status HTTP:**
   - `200 OK`: contabiliza uso (`use_count`) na chave ativa e retorna a resposta.
   - `401` / `403`: desabilita a chave inválida/revogada e aciona a próxima chave ativa.
   - `429`: coloca a chave em cooldown temporário (`COOLDOWN_SECONDS=60`, `main.py:38`) e faz failover automático.
   - `5xx`: tenta novamente utilizando a próxima chave disponível.
   - **Seleção da chave ativa:** `select_key` escolhe a primeira chave disponível em ordem, ignorando chaves desabilitadas ou em cooldown (`main.py:124`).
5. **OpenRouter API:** recebe a requisição autenticada e retorna a resposta do modelo LLM.
   - **Modelo de referência:** `ANTHROPIC_DEFAULT_OPUS_MODEL` utiliza `nvidia/nemotron-3-ultra:free` (alinhado em `data-model.md`, `CLAUDE.md` e `README.md`).

### Segurança e isolamento

- Chaves reais ficam apenas em `tools/openrouter-proxy/.env` (ignorado pelo Git).
- Logs e `/health` exibem apenas identificadores mascarados (ex.: `Key #1 (...887c)`).
- Variáveis de ambiente injetadas apenas no escopo da execução do `claude`.

### Comandos rápidos de operação e diagnóstico

| Ação | Comando |
|------|---------|
| Verificar saúde/chaves | `curl -s http://127.0.0.1:4000/health` |
| Ver logs em tempo real | `tail -f /tmp/openrouter-proxy.log` |
| Listar processo ativo | `pgrep -af "uvicorn main:app"` |
| Encerrar proxy em background | `pkill -f "uvicorn main:app"` |

---

## Referência Rápida

- **Fluxo completo de Git (branches, commits, PRs, releases, hotfix, SemVer e rollback):** consulte [`docs/GIT_DEV_WORKFLOW.md`](./docs/GIT_DEV_WORKFLOW.md).
- **Convenções do projeto:** consulte também `CLAUDE.md` — seção *"Convenção de Branches e Pull Requests"*.
