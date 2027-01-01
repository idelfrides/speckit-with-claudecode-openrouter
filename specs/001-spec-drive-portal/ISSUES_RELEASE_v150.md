# Backlog & Melhorias — Release v1.5.0

**Branch**: `feature/melhorias_v5`
**Data**: 2027-01-01
**Status**: Planejado — backlog de melhorias e documentação para a Release v1.5.0 do portal Spec Kit + Claude Code + OpenRouter Guide, após a conclusão da v1.4.0 na branch `feature/melhorias_v4`.
**Contexto**: Este documento registra os itens concluídos na branch `feature/melhorias_v5` (ordem LIFO, mais recentes no topo) e os itens planejados para a Release v1.5.0. Nenhum arquivo de código (`index.html`, `css/`, `js/` nem artefatos da v1.4.0) é alterado por este documento; ele serve apenas como registro de backlog para implementação posterior.

---

## Convenções adotadas

- **Ordem LIFO (Last In, First Out):** os itens mais recentes ficam sempre no topo do arquivo.
- **Numeração contínua:** continuação da Release v1.4.0 (`FEAT-26` → `FEAT-27`+, `BUG-08` → `BUG-09`+, `CHANGE-1` → `CHANGE-2`+; novos prefixos conforme necessário).
- **Flag de execução obrigatória:** cada item informa `Execução: [Manual | Automático]`, preenchida quando o item for concluído.
- **Regras Invioláveis (constitution.md):** nenhuma alteração regressa as alíneas a)–f) nem os itens de preservação/não-regressão; em particular, a proibição do termo `POC` (alínea f) se aplica a este documento e a todos os itens aqui listados.

---

### T-20 — Links do repositório renomeado (`poc-` → `speckit-`) | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** O repositório remoto foi renomeado de `poc-speckit-with-claudecode-openrouter` para `speckit-with-claudecode-openrouter`, mas algumas URLs ativas de código/portal ainda apontavam para o nome antigo.
- **Especificação da Solução:** Atualizar apenas as URLs ativas de código/portal para `speckit-with-claudecode-openrouter`, preservando a regra f) da constitution.md (proibição do termo `POC`). Itens em specs/históricos antigos foram listados antes de decidir; nenhuma ocorrência restante foi deixada no código ativo.
- **Arquivos alterados:** `index.html`, `autor.html`, `js/app.js`.
- **Critérios de Aceitação:**
  - Zero ocorrências de `poc-speckit-with-claudecode-openrouter` em código ativo (`index.html`, `autor.html`, `js/app.js`, etc.);
  - Links de releases apontando para `https://github.com/idelfrides/speckit-with-claudecode-openrouter/releases`;
  - Sem regressão nem uso do termo proibido.

### T-19 — Verificação WORKFLOW.md e backlog v1.5.0 | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** `WORKFLOW.md` existe mas não menciona a release `v1.5.0` nem um arquivo de backlog `ISSUES_RELEASE_v150.md`, que ainda não existia em `specs/001-spec-drive-portal/`.
- **Especificação da Solução:** Verificar se `WORKFLOW.md` precisa de atualização pontual mencionando a release `v1.5.0` / `ISSUES_RELEASE_v150.md`. Recomendação: criar o arquivo de backlog `ISSUES_RELEASE_v150.md` primeiro, e só então adicionar a menção pontual em `WORKFLOW.md`.
- **Critérios de Aceitação:**
  - `ISSUES_RELEASE_v150.md` criado em `specs/001-spec-drive-portal/`;
  - `WORKFLOW.md` revisado quanto à necessidade de menção a v1.5.0.

### T-18 — Screenshots órfãos em `assets/general/` (leitura + remoção) | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** `assets/general/` continha 5 arquivos de screenshot (`Screenshot 2026-12-03 154758.png` … `154925.png`, ~200–270 KB cada) que não eram referenciados em HTML, CSS, JS nem Markdown (`git grep` retornou vazio).
- **Especificação da Solução:** Listar os 5 arquivos (nome, tamanho, data) e confirmar órfandade via `git grep`. Não deletar antes de mostrar ao autor. Após confirmação, remover os 5 arquivos.
- **Critérios de Aceitação:**
  - Lista dos 5 arquivos apresentada ao autor antes de qualquer remoção;
  - Confirmação de que nenhum é referenciado no repositório;
  - Remoção dos 5 arquivos executada apenas com autorização prévia.

### T-17 — CORS no proxy local `tools/openrouter-proxy/main.py` | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O proxy local (FastAPI, `127.0.0.1:4000`) não declarava middleware CORS, o que impede o portal estático local de chamá-lo via navegador em ambiente de desenvolvimento.
- **Especificação da Solução:** Adicionar `CORSMiddleware` com `allow_origin_regex` restrito a origens locais (`http://localhost:*` / `http://127.0.0.1:*`), métodos e headers liberados, `allow_credentials=True`. O proxy já restringia `/admin/reset` a localhost, então a adição é segura e limpa.
- **Critérios de Aceitação:**
  - `CORSMiddleware` importado e registrado no app FastAPI;
  - `allow_origin_regex` restrito a `localhost` / `127.0.0.1` (qualquer porta);
  - Sem exposição a origens externas.

### T-15 — SEO / Open Graph / Canonical / Twitter Cards | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** `index.html` e `autor.html` não possuíam tags de canonical, Open Graph nem Twitter Cards, prejudicando indexação e compartilhamento em redes sociais.
- **Especificação da Solução:** Adicionar no `<head>` de ambas as páginas: `rel="canonical"` com URL absoluta da página; Open Graph (`og:type`, `og:locale=pt_BR`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image`); Twitter Cards (`twitter:card=summary`, `twitter:title`, `twitter:description`, `twitter:image`). Reaproveitar exatamente o `<title>` e `<meta name="description">` existentes. `og:type=website` em `index.html`, `profile` em `autor.html`. Imagem social: URL absoluta para `assets/media/apple-touch-icon.png` (PNG). Cache-busting `?v=2` alinhado ao favicon.
- **Critérios de Aceitação:**
  - Todas as tags citadas presentes em `index.html` e `autor.html`;
  - URL base confirmada no `README.md` (`https://idelfrides.github.io/speckit-with-claudecode-openrouter/`);
  - Zero ocorrências do termo proibido (`POC`) nos textos das meta tags;
  - Coerência entre `<title>`, `<meta name="description">` e as tags OG/Twitter.

### T-09 — CSS `.orb` (redução de custo de GPU) | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** `.orb` usava `filter: blur(60px)` em orbs de 300–400 px, gerando paint + composite contínuos em desktop.
- **Especificação da Solução:** Substituir `filter: blur(60px)` por `radial-gradient(circle, var(--cor) 0%, transparent 70%)` em `.orb-1`, `.orb-2`, `.orb-3`, mantendo cores, tamanhos e posições. Manter `.orb` desativado em `max-width: 1023px` (ampliado de 768px) e sob `prefers-reduced-motion`. Animação mantida apenas em `transform`/`opacity` (`orb-move`), sem `top`/`left`; sem `will-change` desnecessário.
- **Critérios de Aceitação:**
  - Zero ocorrências de `filter: blur(60px)` em `.orb`;
  - `.orb` oculto em `max-width: 1023px` e `prefers-reduced-motion: reduce`;
  - Estética neon suave preservada no desktop com custo de GPU menor.

### T-08 — CSS `.bg-animation` / `@keyframes gradient-move` (fundo estático) | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** `.bg-animation` animava `background-position` em camada `fixed` de tela inteira a cada 12s, gerando repaint contínuo da camada de fundo.
- **Especificação da Solução:** Tornar o gradiente de `.bg-animation` estático (remover `animation: gradient-move 12s ease infinite;`), ajustar `background-size` de `400% 400%` para `100% 100%`. Remover `@keyframes gradient-move` por não ser usado em nenhum outro lugar.
- **Critérios de Aceitação:**
  - Zero ocorrências de `gradient-move` em `css/styles.css`;
  - `background-size: 100% 100%` sem animação contínua;
  - Visual escuro/sutil mantido, sem repaint contínuo.

### T-07 — Logo PNG/WebP 160×160 (otimização de ativo) | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** `assets/media/S3K_CC_OP_Guide_Logo_transparente.png` tinha 734.062 bytes (801×801 RGBA), ~10× maior que o máximo exibido (80px desktop, 58px mobile).
- **Especificação da Solução:** Gerar com Pillow (`LANCZOS`): `assets/media/S3K_CC_OP_Guide_Logo_transparente.webp` 160×160 (qualidade 88, alfa preservada) e redimensionar/otimizar o PNG original para 160×160 (alfa preservada). Atualizar `index.html` e `autor.html` para `<picture>` com `<source type="image/webp">` + `` fallback PNG, adicionando `width="80" height="80"` para evitar CLS. Cache-busting `?v=2`.
- **Critérios de Aceitação:**
  - PNG reduzido de ~734 KB para ~32 KB (160×160 RGBA, alfa preservada);
  - WebP gerado em ~7,5 KB (160×160 RGBA, alfa preservada);
  - `<picture>` com WebP + fallback PNG em ambas as páginas;
  - `width="80" height="80"` no `` (sem CLS).

### T-06 — Favicon multiescala + `apple-touch-icon.png` | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** `favicon.ico` (raiz) tinha 2.233.752 bytes e era na verdade um JPEG 2048×2048 com extensão `.ico` incorreta; não havia `apple-touch-icon.png`.
- **Especificação da Solução:** Gerar com Pillow um `favicon.ico` real multiescala (16/32/48/256 embutidos) e um `apple-touch-icon.png` 180×180 (PNG otimizado). Mover `apple-touch-icon.png` para `assets/media/`. Atualizar `index.html` e `autor.html` (linhas 15–17): remover `sizes="any"`, apontar `rel="icon"`/`rel="shortcut icon"` para `favicon.ico?v=2` (`type="image/x-icon"`), `rel="apple-touch-icon"` para `assets/media/apple-touch-icon.png?v=2` (`sizes="180x180"`).
- **Critérios de Aceitação:**
  - `favicon.ico` ICO genuíno com 4 entradas (16/32/48/256), ~48 KB (< 50 KB);
  - `apple-touch-icon.png` PNG 180×180 RGBA em `assets/media/`;
  - Tags `<link>` corrigidas em `index.html` e `autor.html` com `?v=2`.

---

## Itens Planejados — Release v1.5.0 (pendentes)

### FEAT-27 — (a definir) | Status: `[ ] Planejado` | Execução: `Manual`

- **Status:** `[ ] Planejado`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** Nova funcionalidade para a release v1.5.0, escopo a ser definido com o autor.
- **Critérios de Aceitação:** a definir.

### FEAT-26 — (a definir) | Status: `[ ] Planejado` | Execução: `Manual`

- **Status:** `[ ] Planejado`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** Nova funcionalidade para a release v1.5.0, escopo a ser definido com o autor.
- **Critérios de Aceitação:** a definir.

### CHANGE-2 — (a definir) | Status: `[ ] Planejado` | Execução: `Manual`

- **Status:** `[ ] Planejado`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** Mudança pontual para a release v1.5.0, escopo a ser definido com o autor.
- **Critérios de Aceitação:** a definir.

### CHANGE-3 — Melhorias estruturais e operacionais | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** A automação de sincronização de versão (`scripts/sync-version.mjs` + `.githooks/pre-commit`) estava limitada a `js/app.js`, `index.html` e `autor.html`, deixando `README.md` e `CLAUDE.md` fora do fluxo de release. Além disso, o `README.md` mantinha uma seção comentada obsoleta (`v1.1.0`) em vez de apontar para o `CHANGELOG.md`.
- **Critérios de Aceitação:**
  - `scripts/sync-version.mjs` atualiza `README.md` (badge `shields.io`, link da tag GitHub e título da seção da release atual) e `CLAUDE.md` (título principal e subtítulo da estrutura de ficheiros), mantendo `CHANGELOG.md` como fonte única somente leitura e ignorando `ISSUES_RELEASE_*.md`, `.claude/skills/` e `.specify/`.
  - `.githooks/pre-commit` inclui `README.md` e `CLAUDE.md` no `git add` automático em branches `release/*` com `CHANGELOG.md` staged.
  - Seção comentada antiga (`v1.1.0`) substituída por referência ativa ao `CHANGELOG.md` no `README.md`, com entrada correspondente no sumário.
- **Escopo Concluído:**
  1. Expansão de `scripts/sync-version.mjs` para sincronizar também `README.md` (badge `shields.io`, link da tag no GitHub e título da seção da release atual) e `CLAUDE.md` (título principal e subtítulo da estrutura de ficheiros), mantendo `CHANGELOG.md` como fonte única somente leitura e ignorando ficheiros históricos (`ISSUES_RELEASE_*.md`) e versões do Spec Kit (`1.4.7`).
  2. Atualização de `.githooks/pre-commit` para incluir `README.md` e `CLAUDE.md` no `git add` automático em branches `release/*` com `CHANGELOG.md` staged.
  3. Substituição da seção comentada antiga (`v1.1.0`) no `README.md` por uma referência ativa e permanente ao `CHANGELOG.md`.

### BUG-9 — (a definir) | Status: `[ ] Planejado` | Execução: `Manual`

- **Status:** `[ ] Planejado`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** Correção de bug para a release v1.5.0, escopo a ser definido com o autor.
- **Critérios de Aceitação:** a definir.

---

**Version**: 1.0.0 | **Ratified**: 2027-01-01 | **Last Amended**: —
