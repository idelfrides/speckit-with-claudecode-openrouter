# Backlog & Melhorias — Release v1.4.0

**Branch**: `feature/melhorias_v4`
**Data**: 2026-12-29
**Status**: Planejado — backlog de melhorias e documentação para a Release v1.4.0 do portal Spec Kit + Claude Code + OpenRouter Guide, após a conclusão da v1.3.0 na branch `feature/melhorias_v3`.
**Contexto**: Este documento registra inicialmente os itens planejados para a Release v1.4.0. Nenhum arquivo de código (`index.html`, `css/`, `js/` nem artefatos da v1.3.0) é alterado por este documento; ele serve apenas como registro de backlog para implementação posterior.

---

## Convenções adotadas

- **Ordem LIFO (Last In, First Out):** os itens mais recentes ficam sempre no topo do arquivo.
- **Numeração contínua:** continuação da Release v1.3.0 (`FEAT-25` → `FEAT-26`+, `BUG-08` → `BUG-09`+, `DOCS-03` → `DOCS-04`+; novos prefixos `CHANGE-1`, `CHANGE-2`).
- **Flag de execução obrigatória:** cada item informa `Execução: [Manual | Automático]`, preenchida quando o item for concluído.

---

### FEAT-26 — Background animado/movimento em todas as páginas | Status: `[x] Abortada / Descartada` | Execução: `Automático`

- **Status:** `[x] Abortada / Descartada`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O portal exibe fundo estático (`#050811`, Cyber Dark Ambient) em todas as páginas, sem movimento que reforce a estética cyber dark electric neon do design system, tornando as páginas visualmente planas em comparação com o restante da proposta visual.
- **Justificativa técnica (descarte):** Priorização de performance, velocidade de carregamento e ausência de uso contínuo de GPU/CPU no portal. Animações de background contínuas consomem recursos de renderização (GPU/CPU) mesmo em estado ocioso, impactam o First Contentful Paint e contradizem o objetivo de um portal estático, leve e pronto para GitHub Pages (constitution Princípio I). O benefício visual não justifica o custo de desempenho para todos os dispositivos (360px a 1920px+).
- **Especificação da Solução:** Adicionar animação de background/movimento (malha de gradiente animada, orbs ou partículas sutis) em todas as páginas (`index.html` e `autor.html`), respeitando `prefers-reduced-motion: reduce`, abordagem mobile-first (360px a 1920px+), sem CSS inline (todo estilo em `css/styles.css`, mapeado a tokens `:root`) e sem sobrepor ou degradar o `<header>` (que deve manter `z-index: 2000`) nem o conteúdo visível.
- **Critérios de Aceitação:**
  - Animação de background presente e em movimento em todas as páginas;
  - Respeita `prefers-reduced-motion: reduce` (animação desativada);
  - Sem CSS inline; todo estilo em `css/styles.css`, mapeado a tokens `:root`;
  - Sem regressão visual nem impacto na navbar (`z-index: 2000`) em desktop (`1440px+`) e mobile (`360px`);
  - Validação visual manual necessária: abrir `index.html` e `autor.html` no navegador (mobile 360px, tablet, desktop) para confirmar movimento do background sem overflow horizontal e sem sobreposição de elementos.

### CHANGE-2 — Mudar o título do portal (a definir) | Status: `[x] Abortada / Descartada` | Execução: `Manual`

- **Status:** `[x] Abortada / Descartada`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O título do portal (tag `<title>`, `navbar` e hero de `index.html`, bem como título da `autor.html`) precisa ser revisado e alinhado com a nova identidade da release v1.4.0; o texto exato ainda está a definir.
- **Justificativa técnica (descarte):** Mudança de título descartada para evitar regressão de marca, links externos já divulgados e impacto em SEO e bookmarks. O título atual ("Spec Kit + Claude Code + OpenRouter Guide") está consolidado; qualquer alteração exigiria atualização de metadados, favicon, redes sociais e documentação externa, com custo maior que o benefício esperado na v1.4.0.
- **Especificação da Solução:** Definir o novo título do portal com o autor e aplicá-lo em todas as páginas (`index.html` e `autor.html`) e metadados relevantes, sem CSS inline, sem alterar a estrutura de coluna única centralizada da `autor.html` e sem regressão na navbar nem no drawer mobile.
- **Critérios de Aceitação:**
  - Novo título do portal definido e aplicado em `<title>` e em todos os locais onde o título antigo aparecia;
  - Aplicação em `index.html` e `autor.html`;
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Sem regressão na `navbar` (desktop e drawer mobile) nem na coluna única centralizada da `autor.html`;
  - Validação manual necessária: confirmar o novo título nas abas do navegador e nas páginas renderizadas.

### CHANGE-1 — Mudar o estilo dos Headlines 1 e 2 | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Os Headlines 1 e 2 da seção Hero em `index.html` precisavam de um novo estilo visual alinhado ao refinamento da release v1.4.0 do design system Cyber Dark Electric Neon.
- **Especificação da Solução:** Alterações exclusivamente em `css/styles.css` (sem CSS inline), respeitando `prefers-reduced-motion: reduce` e mobile-first (360px a 1920px+):
  - **Headline 1 (texto):** animação contínua e sutil `@keyframes hero-headline-1-pulse` (leve pulso de escala/opacidade, distinta da `hero-badge-float`), aplicada em todos os dispositivos; conectores `+` com cores distintas — primeiro conector em `--accent-secondary` (Emerald) e segundo em `--accent-warning` (Âmbar, terciária reaproveitada de `:root`).
  - **Headline 2 (containers `.svg`):** bordas com as cores hex dominantes reais extraídas de cada `.svg` (`#C8FF00` spec-kit, `#D97757` claude-code, `#FF34CC` openrouter), espessura `2px`, brilho sutil apenas na borda em repouso (sem glow difuso no fundo do card, sem `filter: drop-shadow` nos `.svg` internos), animação `hero-badge-float` mantida em repouso, destaque neon mais forte exclusivamente em `:hover` / `:focus-visible`.
- **Critérios de Aceitação:**
  - Animação sutil contínua no Headline 1 em desktop e mobile, respeitando `prefers-reduced-motion: reduce`;
  - Conectores `+` do Headline 1 com cores secundária e terciária do tema;
  - Bordas dos containers do Headline 2 com cores hex reais e espessura 2px;
  - Sem glow difuso no fundo dos cards nem drop-shadow nos SVGs internos;
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Query string de cache-busting (`?v=`) do CSS atualizada em `index.html` (`?v=71`);
  - Sem regressão na transição suave entre headlines, `font-family` do Headline 1, `.gratuito2026`, `navbar` nem `footer`;
  - Validação visual manual necessária: abrir `index.html` no navegador (mobile 360px e desktop).

### DOCS-04 — Atualizar Matriz de Tecnologias (incluir Claude Code for VS Code + auditoria geral) | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** A Matriz de Tecnologias do portal (`js/data.js` e seção correspondente em `index.html`) não incluía o Claude Code for VS Code nem várias ferramentas efetivamente usadas no repositório (proxy local OpenRouter, fontes, analytics, etc.), e não havia passado por auditoria geral de versões, links oficiais e snippets copiáveis.
- **Especificação da Solução:** Auditoria completa do repositório (`index.html`, `autor.html`, `README.md`, `WORKFLOW.md`, `tools/openrouter-proxy/`, `scripts/`, `specs/.../data-model.md`) e adição de 8 novas tecnologias ao array `TECNOLOGIAS` em `js/data.js`, seguindo exatamente o padrão existente (`nome`, `versao`, `linkOficial`, `categoria`), sem CSS inline e sem regressão nos filtros da matriz (`js/app.js`) nem na responsividade.
- **Itens adicionados à matriz:**
  1. **Claude Code for VS Code** — Última estável (VS Code Marketplace) — `https://marketplace.visualstudio.com/items?itemName=Anthropic.claude-code` — Extensão de IDE
  2. **FastAPI** — 0.100.x — `https://fastapi.tiangolo.com/` — Backend / Proxy
  3. **uvicorn** — 0.20.x — `https://www.uvicorn.org/` — Servidor ASGI
  4. **httpx** — 0.24.x — `https://www.python-httpx.org/` — Cliente HTTP
  5. **python-dotenv** — 1.0.x — `https://pypi.org/project/python-dotenv/` — Biblioteca Python
  6. **Specify CLI** — 1.4.x — `https://github.com/github/spec-kit` — CLI Spec Kit
  7. **Google Fonts** — v2 (API de fontes) — `https://fonts.google.com/` — Tipografia / Fontes
  8. **Google Analytics 4 (gtag.js)** — v4 — `https://developers.google.com/analytics` — Analytics
- **Critérios de Aceitação:**
  - Claude Code for VS Code adicionado com referência real e link oficial do Marketplace;
  - 8 novas tecnologias adicionadas seguindo o padrão estrutural dos itens existentes;
  - Botão Ver Todos / Retrair Todos (`FEAT-21`) funcionando sem regressão;
  - Responsividade mantida (360px a 1920px+);
  - Sem CSS inline; alteração exclusivamente em `js/data.js`;
  - Conteúdo em Português do Brasil (pt-BR);
  - Sem uso do termo `POC`.

---

## Observações

- Este documento é um **backlog formal** para a Release v1.4.0. Itens concluídos: **CHANGE-1, DOCS-04**. Itens abortados/dispensados: **FEAT-26, CHANGE-2** (justificativa registrada em cada item).
- Nenhum arquivo da Release v1.3.0 foi alterado por este documento; `specs/001-spec-drive-portal/ISSUES_RELEASE_v130.md` foi mantido 100% intacto.
- Após revisão deste backlog, as melhorias planejadas poderão ser implementadas incrementalmente, respeitando a constituição e o design system do projeto.
