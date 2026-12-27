# Backlog & Melhorias — Release v1.2.0

**Branch**: `feature/melhorias_v2`
**Data**: 2026-12-25
**Status**: Planejado — backlog de melhorias e documentação para a Release v1.2.0 do portal Spec Kit + Claude Code + OpenRouter Guide, após a conclusão da v1.1.0 na branch `feature/melhorias_v2`.
**Contexto**: Este documento registra inicialmente os itens planejados para a Release v1.2.0. Nenhum arquivo de código (`index.html`, `css/`, `js/` nem artefatos da v1.1.0) é alterado por este documento; ele serve apenas como registro de backlog para implementação posterior.

---

## Convenções adotadas

- **Ordem LIFO (Last In, First Out):** os itens mais recentes ficam sempre no topo do arquivo.
- **Numeração contínua:** continuação da Release v1.1.0 (`FEAT-14` → `FEAT-15`+).
- **Flag de execução obrigatória:** cada item informa `Execução: [Manual | Automático]`.

---

### FEAT-16 — Proxy local de rotação e failover de API Key do OpenRouter (3 contas) | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O portal não possui mecanismo automático de controle nem rotação entre múltiplas contas (API Keys) do OpenRouter, dificultando o uso contínuo de modelos gratuitos (`:free`) quando uma chave atinge o limite diário ou expira.
- **Especificação da Solução:** Criar proxy local em Python (FastAPI + httpx) em `tools/openrouter-proxy/main.py` com:
  - `KeyManager` que carrega até 3 API Keys (`OPENROUTER_API_KEYS` ou `OPENROUTER_API_KEY_1..N`), mantém estado em memória (`active`, `cooldown`, `disabled`) e faz rotação automática:
    - `401`/`403` → marca como `disabled` e tenta a próxima;
    - `402` → marca como `disabled` (sem créditos) e tenta a próxima;
    - `429` → coloca em `cooldown` respeitando `Retry-After` (fallback `COOLDOWN_SECONDS`) e tenta a próxima;
    - `5xx`/timeout/erro de conexão → failover temporário para a próxima chave na mesma requisição.
  - Quando todas falham, retorna HTTP `503` com resumo do motivo de cada chave.
  - Rota catch-all (`/{path:path}`) suportando `GET`, `POST`, `OPTIONS`, etc., repassando query params, body e headers (substituindo `Authorization: Bearer <chave_ativa>` e removendo headers hop-by-hop).
  - Suporte a streaming (`stream: true` / `text/event-stream`) com `StreamingResponse` + `httpx`, verificando o status HTTP antes de iniciar o stream para failover transparente em `401`/`402`/`403`/`429`/`5xx`.
  - Endpoint `GET /health` com status geral e lista de chaves (apenas rótulo e sufixo mascarado).
  - Endpoint `POST /admin/reset` para reativar chaves `disabled`.
  - Dependências mínimas e fixadas (`fastapi`, `uvicorn[standard]`, `httpx`, `python-dotenv`).
  - `.env.example` versionado sem segredos; `.env`, `.venv/` e `__pycache__/` protegidos pelo `.gitignore`.
- **Critérios de Aceitação:**
  - Rotação correta para `401`/`403`/`402` (`disabled`), `429` (`cooldown` com `Retry-After`) e `5xx`/timeout (failover);
  - Streaming SSE preservado e status HTTP checado antes de abrir o stream;
  - Nenhuma chave exposta em logs ou no `/health` (sempre mascarada);
  - `.gitignore` protege `.env` e `.venv/` e nenhum arquivo do portal estático foi modificado;
  - `scripts/sync-version.mjs`, `js/app.js`, `js/data.js`, `index.html`, `autor.html`, `css/` não foram alterados.

### FEAT-22 — Sincronização automática de APP_VERSION via hook pre-commit no Release Flow | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Durante o Release Flow, o autor precisava alterar manualmente o `APP_VERSION` e o `?v=` do cache-busting em `index.html` e `autor.html` antes de criar a tag `vx.y.z`, gerando risco de esquecimento e inconsistência entre a versão do portal e o CHANGELOG.md.
- **Especificação da Solução:** Criar script `scripts/sync-version.mjs` que lê a primeira versão semântica do `CHANGELOG.md`, atualiza `APP_VERSION` no `js/app.js` e o `?v=` da tag `<script>` em `index.html` e `autor.html`. Criar hook `.githooks/pre-commit` que dispara apenas em branches `release/*` com `CHANGELOG.md` staged, executando o script e incluindo os arquivos alterados no mesmo commit `chore(release): prepare x.y.z`. Documentar o fluxo na seção 7 do `docs/GIT_DEV_WORKFLOW.md`.
- **Critérios de Aceitação:**
  - Script extrai corretamente a versão semântica do `CHANGELOG.md` (ignora `Unreleased`);
  - Script é idempotente (rodar duas vezes não gera alterações extras);
  - Script falha com mensagem clara e exit code != 0 se não encontrar versão válida;
  - Hook `.githooks/pre-commit` dispara apenas em branches `release/*` com `CHANGELOG.md` staged;
  - Fora dessas condições, o hook sai com `exit 0` sem alterar nada;
  - `APP_VERSION` e `?v=` são atualizados no mesmo commit do `chore(release): prepare x.y.z`;
  - `docs/GIT_DEV_WORKFLOW.md` seção 7 documenta o fluxo com o hook ativo;
  - Zero alterações em `CHANGELOG.md`, `index.html`, `autor.html`, `css/` ou no valor atual `v1.1.0` na branch `feature/melhorias_v2` (não estamos em `release/*`).

### BUG-04 — Corrigir orientação do tooltip de ícones "Copiar comando" (divs 2. Python, 5. Claude Code CLI e 6. Instalar e Inicializar o Spec Kit) | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Os ícones de "Copiar comando" exibiam o tooltip **acima** do ícone em todas as divs. Nas seções **2. Python**, **5. Claude Code CLI** e **6. Instalar e Inicializar o Spec Kit**, o posicionamento acima causava sobreposição/corte visual em certas condições de layout, prejudicando a leitura do texto do tooltip.
- **Especificação da Solução:** Adicionar a classe modificadora `.tooltip-left` aos 8 ícones de copiar dessas 3 divs (2 do Python, 3 do Claude Code CLI, 3 do Instalar e Inicializar o Spec Kit) e criar as regras CSS `.copy-btn.tooltip-left[data-tooltip]::after` e `::before` para reposicionar o tooltip **do lado esquerdo** do ícone (`right: calc(100% + 8px)`, `top: 50%`, `transform: translateY(-50%)`), com a seta indicadora (`::before`) apontando para a **direita** (em direção ao ícone). Manter o mesmo estilo *Cyber Dark Electric Neon* (fundo escuro glassmórfico, borda ciano, tipografia, `white-space: nowrap`, transição suave e feedback "Copiado!"). Os demais ícones de copiar do portal continuam com o tooltip acima do ícone (`FEAT-20`).
- **Critérios de Aceitação:**
  - Todos os ícones de copiar das divs **2. Python**, **5. Claude Code CLI** e **6. Instalar e Inicializar o Spec Kit** exibem o tooltip **do lado esquerdo** do ícone, centralizado verticalmente, mantendo o estilo atual e sem cortes (`overflow`);
  - Os demais ícones de copiar do portal continuam exibindo o tooltip **acima** do ícone (`FEAT-20`);
  - A acessibilidade (`aria-label`), a ação de copiar e o feedback visual ("Copiado!") continuam funcionando;
  - Zero regressão em outras seções ou estilos;
  - `cache-busting` (`?v=`) do CSS incrementado em `index.html`.

### FEAT-21 — Adicionar comportamento de expandir/retrair no botão da Matriz de Tecnologias | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** A seção **Matriz de Tecnologias, Versões e Links Oficiais** exibia todos os cards imediatamente ao carregar a página, sem opção de colapsar/expandir. Não havia um controle para mostrar ou ocultar todos os itens de uma vez.
- **Especificação da Solução:** Implementar um controle de toggle (expandir/retrair) no botão "Todos" da Matriz de Tecnologias. No estado inicial (repouso), a matriz inicia colapsada/invisível com o botão exibindo **"Ver Todos"** (`aria-expanded="false"`) e estilo neutro. Ao clicar em "Ver Todos", todos os itens são exibidos, o botão muda para **"Retrair Todos"** (`aria-expanded="true"`) com realce de estado ativo. Ao clicar em "Retrair Todos", todos os itens são ocultados e o botão retorna ao estado inicial. Os filtros de categoria existentes continuam funcionando: ao clicar em uma categoria, apenas essa categoria é exibida e o botão toggle volta ao estado de repouso ("Ver Todos", `aria-expanded="false"`), sem quebrar ou dessincronizar.
- **Critérios de Aceitação:**
  - Ao carregar a página, a Matriz de Tecnologias inicia colapsada/invisível e o botão exibe **"Ver Todos"** em estado neutro (`aria-expanded="false"`);
  - Ao clicar em "Ver Todos", todos os itens aparecem com transição suave, o texto muda para **"Retrair Todos"** e o botão ganha realce de estado ativo (`aria-expanded="true"`);
  - Ao clicar em "Retrair Todos", todos os itens são ocultados e o botão retorna exatamente ao estado inicial (**"Ver Todos"**, cor neutra, `aria-expanded="false"`);
  - Os filtros de categoria existentes continuam funcionando: ao clicar em uma categoria, apenas essa categoria é exibida e o botão toggle volta ao estado de repouso, sem dessincronização;
  - `cache-busting` (`?v=`) do CSS e JS incrementado em `index.html` e `autor.html`;
  - Sem alterações em outras seções, classes CSS existentes (exceto `.tech-grid.matriz-collapsed`), Google Analytics, navbar, rodapé ou badges de versão.

### FEAT-20 — Corrigir tooltip de hover dos ícones "Copiar comando" (eliminar duplicidade e posicionar acima) | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Os botões/ícones de "Copiar comando" exibiam o atributo `title="..."` nativo, que gera um segundo balão de tooltip padrão do navegador (sistema) abaixo do ícone, duplicando o tooltip estilizado já existente via CSS (`::after` com `data-tooltip`). Isso causava redundância visual e posicionamento incorreto.
- **Especificação da Solução:** Remover o atributo `title="..."` de todos os botões `.copy-btn` (preservando `aria-label` para acessibilidade e `data-tooltip` para o tooltip estilizado). Reestilizar o tooltip via pseudo-elemento `::after` (e `::before` para a seta) posicionado **acima** do ícone (`bottom: calc(100% + 8px)`, `left: 50%`, `transform: translateX(-50%)`), com pequeno triângulo indicador voltado para baixo, `white-space: nowrap`, `pointer-events: none`, fundo escuro translúcido/glassmórfico, borda fina ciano (`rgba(0, 240, 255, 0.35)`), texto legível e transição suave no hover/focus-visible. Garantir `z-index` adequado (`2100`) e `overflow: visible` no `.copy-btn` para evitar cortes por containers com `overflow: hidden`. O feedback de cópia ("Copiado!") continua funcionando normalmente via `mostrarFeedbackCopia()`.
- **Critérios de Aceitação:**
  - Nenhum ícone de copiar comando possui atributo `title` nativo (zero tooltip duplicado do navegador);
  - Apenas o tooltip estilizado no tema *Cyber Dark Electric Neon* aparece, sempre acima do ícone, sem cortes em desktop (`1440px+`) nem mobile (`360px`);
  - Acessibilidade (`aria-label="Copiar comando"` / `"Copiar configuração"`) mantida;
  - Ação de copiar + feedback visual ("Copiado!") continuam funcionando normalmente;
  - `cache-busting` (`?v=`) do CSS incrementado em `index.html` e `autor.html`;
  - Sem alterações em outras classes CSS, HTML, JS, Google Analytics ou layout da FEAT-18.

### FEAT-19 — Mecanismo de controle e apresentação da release atual (`{vx.y.z}`) no portal | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O portal não exibe de forma centralizada a release vigente (`{vx.y.z}`), dificultando que visitantes e o autor identifiquem a versão atual do portal.
- **Especificação da Solução:** Criar uma fonte única de versão (`const APP_VERSION = 'v1.1.0'` + `RELEASES_URL` para as Releases do GitHub) em `js/app.js` e popular dinamicamente todos os elementos com o atributo `data-app-version` (preenchendo o texto com `APP_VERSION` e, se for tag `<a>`, garantindo `href = RELEASES_URL`, `target="_blank"` e `rel="noopener noreferrer"`). A função roda em `DOMContentLoaded` via `init()` tanto em `index.html` quanto em `autor.html`. Apresentação híbrida (Opção C): navbar com badge minimalista clicável (`v1.1.0`) ao lado do nome do portal no topo esquerdo, e rodapé com a mesma versão clicável de forma discreta abaixo do nome do portal da FEAT-18. Estilização via classes isoladas `.version-badge`, `.version-badge--nav` e `.version-badge--footer` no tema *Cyber Dark Electric Neon*, com cor esmeralda/neon green (`#34D399`), tipografia monoespaçada, formato pílula e fundo glassmórfico suave, diferenciando-se sutilmente do ciano principal (`#00F0FF`).
- **Critérios de Aceitação:**
  - Constante única `APP_VERSION = 'v1.1.0'` em `js/app.js` (futuras releases alteram apenas 1 linha);
  - Todos os elementos `[data-app-version]` preenchidos dinamicamente com `v1.1.0` em `index.html` e `autor.html`;
  - Badge clicável `v1.1.0` ao lado da logo na navbar de ambas as páginas, linkando para as Releases do GitHub;
  - Versão exibida no rodapé de ambas as páginas, abaixo do nome do portal (FEAT-18), também clicável para as Releases do GitHub;
  - Badge com estilo diferenciado (esmeralda monoespaçada em pílula, `#34D399`), sem alterar classes CSS existentes;
  - Sem regressão visual no mobile (`360px`) nem desktop (`1440px+`) na navbar, seções P1/P2 ou rodapé da FEAT-18;
  - Sem toque na FEAT-18.

### FEAT-18 — Adicionar nome do portal no topo do rodapé e link "Autor" para `autor.html` no `index.html` | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O `<footer>` do `index.html` não exibia o nome do portal nem o link "Autor" na linha dos demais links do rodapé. O `<footer>` da `autor.html` também não exibia o nome do portal.
- **Especificação da Solução:** Exibir o nome do portal ("Spec Kit Guide", idêntico ao da navbar) no topo do rodapé de `index.html` e `autor.html`, como um link grande, centralizado e responsivo (`font-size: clamp(1.4rem, 3.2vw, 2.2rem)`, `text-align: center`, `display: inline-block`) apontando para o topo de `index.html`. Em `index.html`, adicionar o link "Autor" (`<a href="autor.html">Autor</a>`) no mesmo parágrafo e estilo dos demais links do rodapé (`GitHub Spec Kit · Claude Code CLI · OpenRouter · Autor`). Estilização via classes isoladas `.footer-brand-wrap` e `.footer-brand` em `css/styles.css` (sem modificar classes existentes).
- **Critérios de Aceitação:**
  - Nome do portal visível no topo do `<footer>` de `index.html`, grande (`clamp`), centralizado e responsivo;
  - Nome do portal funciona como link para o topo de `index.html` (`href="index.html"`);
  - Nome do portal visível no topo do `<footer>` de `autor.html`, grande e centralizado, linkando para `index.html`;
  - Link "Autor" presente no rodapé de `index.html` na mesma linha e estilo de `GitHub Spec Kit · Claude Code CLI · OpenRouter · Autor`;
  - Sem CSS inline; todo estilo em `css/styles.css`, mapeado a tokens `:root`;
  - Sem alterações em `<head>` (exceto `?v=` do CSS), Google Analytics, navbar, seções P1/P2, scripts JS ou qualquer funcionalidade já validada.
  - Sem toque na FEAT-19.

### FEAT-17 — Adicionar processo detalhado de criação de conta gratuita e API Key no OpenRouter na seção P2 | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** A seção P2 (OpenRouter Brasil 2026) ainda não traz um processo detalhado de criação de conta gratuita e geração de API Key no OpenRouter.
- **Especificação da Solução:** Acrescentar à seção P2 um passo a passo detalhado para criar uma conta gratuita no OpenRouter e gerar a API Key, reutilizando o acordeão `.sys-req-*` da seção de instalação, reordenado ANTES do card de variáveis de ambiente e estilizado com 4 passos numerados (01–04) no tema *Cyber Dark Electric Neon*.
- **Critérios de Aceitação:**
  - Seção P2 contém processo detalhado de criação de conta gratuita no OpenRouter;
  - Processo inclui geração da API Key;
  - Conteúdo em Português do Brasil (pt-BR) e com link oficial do OpenRouter;
  - Acordeão expansível com toggle de texto e rotação do chevron, idêntico ao da seção de instalação;
  - Bloco posicionado ANTES do card "Variáveis de Ambiente do OpenRouter" (fluxo: conta/chave primeiro, configuração depois);
  - 4 etapas numeradas (01–04) com pílula `#00F0FF`, fundo glassmórfico, borda ciano translúcida e largura total;
  - Passo 03 exibe os campos do modal em grade responsiva (`360px` a `1440px+`) com obrigatórios destacados e valores em `<code>`;
  - Passo 04 inclui callout de atenção (borda âmbar `#FBBF24`) avisando que a chave é exibida apenas uma vez.

### FEAT-16 — Controle automático e rotação de API Key do OpenRouter (3 contas) | Status: `[PLANEJADO]` | Execução: `Automático`

- **Status:** `[PLANEJADO]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O portal não possui mecanismo automático de controle nem rotação entre múltiplas contas (API Keys) do OpenRouter.
- **Especificação da Solução:** Implementar controle automático e rotação de API Key do OpenRouter entre 3 contas.
- **Critérios de Aceitação:**
  - Rotação automática entre 3 API Keys do OpenRouter implementada;
  - Mecanismo de controle de chave ativa funcionando sem intervenção manual.

### FEAT-15 — Aplicar mecanismos para obter métricas do portal (GA4 / Search Console) | Status: `[CONCLUÍDO]` | Execução: `Automático`

- **Status:** `[CONCLUÍDO]`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O portal não coleta métricas de tráfego nem de desempenho de busca, pois não está integrado ao Google Analytics 4 (GA4) nem ao Google Search Console.
- **Especificação da Solução:** Aplicar mecanismos de coleta de métricas do portal via GA4 e Search Console.
- **Critérios de Aceitação:**
  - Integração com Google Analytics 4 (GA4) para métricas de tráfego;
  - Integração com Google Search Console para métricas de busca;
  - Query strings de cache-busting (`?v=`) incrementadas em `index.html` ao alterar qualquer arquivo em `css/*` ou `js/*`.

### DOCS-01 — Criação e consolidação do novo workflow Git em `docs/GIT_DEV_WORKFLOW.md` e referência no `WORKFLOW.md` | Status: `[CONCLUÍDO na branch feature/melhorias_v2]` | Execução: `Manual`

- **Status:** `[CONCLUÍDO na branch feature/melhorias_v2]`
- **Execução:** `Manual`
- **Contexto:** Novo workflow Git criado e consolidado em `docs/GIT_DEV_WORKFLOW.md`, com referência no `WORKFLOW.md`, na branch `feature/melhorias_v2`.
- **Especificação da Solução:** Documentação já consolidada; não há implementação pendente neste item.
- **Critérios de Aceitação:**
  - `docs/GIT_DEV_WORKFLOW.md` existente e consolidado na branch `feature/melhorias_v2`;
  - Referência ao workflow presente no `WORKFLOW.md`.

---

## Observações

- Este documento é um **backlog formal** para a Release v1.2.0. Os itens FEAT-15, FEAT-16, FEAT-17, FEAT-18, FEAT-19, FEAT-20, FEAT-21, FEAT-22 e BUG-04 estão concluídos (**[CONCLUÍDO na branch feature/melhorias_v2]**); o item DOCS-01 está **[CONCLUÍDO na branch feature/melhorias_v2]**.
- Nenhum arquivo da Release v1.1.0 foi alterado por este documento; `specs/001-spec-drive-portal/ISSUES_RELEASE_v110.md` foi mantido 100% intacto.
- Após revisão deste backlog, as melhorias planejadas poderão ser implementadas incrementalmente, respeitando a constituição e o design system do projeto.
