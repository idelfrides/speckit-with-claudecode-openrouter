# Backlog & Melhorias — Release v1.3.0

**Branch**: `feature/melhorias_v3`
**Data**: 2026-12-27
**Status**: Planejado — backlog de melhorias e documentação para a Release v1.3.0 do portal Spec Kit + Claude Code + OpenRouter Guide, após a conclusão da v1.2.0 na branch `feature/melhorias_v2`.
**Contexto**: Este documento registra inicialmente os itens planejados para a Release v1.3.0. Nenhum arquivo de código (`index.html`, `css/`, `js/` nem artefatos da v1.2.0) é alterado por este documento; ele serve apenas como registro de backlog para implementação posterior.

---

## Convenções adotadas

- **Ordem LIFO (Last In, First Out):** os itens mais recentes ficam sempre no topo do arquivo.
- **Numeração contínua:** continuação da Release v1.2.0 (`FEAT-22` → `FEAT-23`+, `BUG-04` → `BUG-05`+, `DOCS-01` → `DOCS-03`).
- **Flag de execução obrigatória:** cada item informa `Execução: [Manual | Automático]`.

---

### FEAT-25 — Animação de pulsar na bolinha verde do badge de versão (`v1.2.0`) na navbar | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O badge de versão da release (`v1.2.0`) na navbar exibia uma bolinha verde estática, sem indicar dinamicamente que o portal está ativo/em execução, reduzindo o feedback visual ao usuário.
- **Especificação da Solução:** Criada a animação `@keyframes version-dot-pulse` em `css/styles.css`, aplicada ao pseudo-elemento `::before` do `.version-badge` (a bolinha verde de 5px). A animação alterna `opacity` entre `1` e `0.35`, com `transform: scale(1)` → `scale(1.15)` e pulso de `box-shadow` verde esmeralda (`0 0 6px #34D399` → `0 0 14px rgba(16, 185, 129, 0.6)`), duração `2s ease-in-out infinite`. O texto `v1.2.0`, a borda e o fundo do badge permanecem estáticos — apenas a bolinha anima. Respeita `@media (prefers-reduced-motion: reduce)` (animação desativada).
- **Critérios de Aceitação:**
  - Bolinha verde do badge `v1.2.0` anima pulsar/piscar continuamente na navbar;
  - Texto `v1.2.0`, borda e fundo do badge permanecem estáticos;
  - `@media (prefers-reduced-motion: reduce)` desativa a animação (`animation: none`);
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Query string de cache-busting (`?v=`) do CSS atualizada em `index.html`;
  - Sem regressão visual no `footer` nem no restante da `navbar`.

### FEAT-24 — Headlines alternantes no Hero: badges SVG (default) e texto, com troca automática a cada 3 minutos | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O hero da página inicial exibia apenas texto corrido ("Workflow completo de desenvolvimento com" + "Spec Kit + Claude Code + OpenRouter") sem variação visual, reduzindo o impacto da seção principal do portal.
- **Especificação da Solução:** Criado o **Headline 2** (default ao carregar) com 3 badges/logos vetoriais SVG inline limpos conectados por `+` (Spec Kit + Claude Code + OpenRouter), com estética coerente ao design system (fundo translúcido escuro, borda neon ciano/esmeralda/âmbar, `drop-shadow` leve). O **Headline 1** é o texto "Spec Kit + Claude Code + OpenRouter". Alternância infinita entre os dois a cada 180000 ms (3 minutos) via `js/app.js`, com animação CSS de entrada/saída (`opacity` + `transform: translateY`/`scale` + `filter: blur`) e `min-height` reservada no container para evitar CLS. Respeita `prefers-reduced-motion: reduce` (troca direta sem deslocamento agressivo). Mobile-first (320px–480px): `flex-wrap: wrap` e tamanho compacto, sem overflow horizontal.
- **Critérios de Aceitação:**
  - Headline 2 (badges SVG) exibida por padrão ao carregar a página;
  - Headline 1 (texto) exibe "Spec Kit + Claude Code + OpenRouter";
  - Textos inalterados: `SPEC-DRIVEN DEVELOPMENT (SDD)`, `< 100% GRATUITO >`, subtítulo e botão `Explorar o Laboratório`;
  - Alternância automática a cada 3 minutos via `HEADLINE_SWAP_INTERVAL_MS = 180000`;
  - Animação suave de entrada/saída com altura mínima reservada (sem salto de layout);
  - `prefers-reduced-motion: reduce` desativa a animação (troca direta);
  - Mobile (320px–480px) sem overflow horizontal nem ícones espremidos;
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Query strings de cache-busting (`?v=`) do CSS e JS atualizadas em `index.html`.

### FEAT-23 — Script `.bat` para execução simplificada do servidor local Python (WSL + abertura do navegador no Windows) | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Atualmente, visualizar o portal estático exige executar comandos Python manualmente no terminal (seção `1. Visualizar o Portal Estático` do `DEV_COMMANDS.md`). Isso gera fricção no fluxo de desenvolvimento e dificulta a execução "com poucos cliques", principalmente no WSL (Ubuntu), onde o servidor roda no Linux enquanto o navegador está no Windows.
- **Especificação da Solução:** Criar um script `.bat` na raiz do projeto que, com poucos cliques (duplo clique), suba o servidor Python local exatamente conforme a seção `1. Visualizar o Portal Estático` do `DEV_COMMANDS.md`, suporte execução no WSL (Ubuntu) e abra automaticamente o navegador no Windows.
- **Critérios de Aceitação:**
  - Script `.bat` existente na raiz do projeto;
  - Script inicia o servidor Python local conforme descrito na seção `1. Visualizar o Portal Estático` do `DEV_COMMANDS.md`;
  - Execução funciona no WSL (Ubuntu) com abertura automática do navegador no Windows;
  - Execução requer poucos cliques (duplo clique no arquivo);
  - Nenhum outro arquivo do portal (`index.html`, `css/`, `js/`, artefatos da v1.2.0) é alterado por este item.
  - Validacao manual necessaria: duplo clique no `start-portal.bat` no Windows para confirmar que o servidor sobe na porta 8080 e o navegador abre em `http://<IP-WSL>:8080/`.

### BUG-08 — Alinhamento vertical da badge de versão (`v1.2.0`) com o título no rodapé (todas as páginas) | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual` (Validado)
- **Contexto / Problema Observado:** A badge de versão da release (`v1.2.0`), exibida no rodapé de todas as páginas, não estava alinhada verticalmente com o título do rodapé, causando desalinhamento visual.
- **Especificação da Solução:** Ajustar as classes `.footer-brand-wrap` (com `display: inline-flex; align-items: center;`) e `.version-badge--footer` (removendo `margin-top`/`display: inline-block` que deslocavam o badge) em `css/styles.css` para alinhar verticalmente a badge com o título `Spec Kit Guide` no rodapé de `index.html` e `autor.html`, sem CSS inline e respeitando o design system Cyber Dark Electric Neon. Texto `Spec Kit Guide` mantido (sem logo).
- **Critérios de Aceitação:**
  - Badge `v1.2.0` alinhada verticalmente com o título `Spec Kit Guide` no rodapé de `index.html` e `autor.html`;
  - Texto `Spec Kit Guide` mantido, sem substituição por logo;
  - Sem CSS inline; todo estilo em `css/styles.css`, mapeado a tokens `:root`;
  - Sem regressão visual em desktop (`1440px+`) nem mobile (`360px`);
  - Corrigido e validado manualmente.

### BUG-07 — Responsividade no mobile na seção de Variáveis de Ambiente do OpenRouter (`.claude/settings.json`) em `index.html`: impedir que `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` ultrapasse a borda externa da div, sem causar efeito colateral nos demais itens | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Em `index.html`, na seção de Variáveis de Ambiente do OpenRouter (`.claude/settings.json`), o valor da variável `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` ultrapassa a borda externa da div em telas mobile, rompendo o layout.
- **Especificação da Solução:** Ajustar regras CSS em `css/styles.css` (quebra de palavra / tratamento de overflow do conteúdo longo) para que a variável respeite a borda externa da div container em mobile, sem causar efeito colateral nos demais itens da lista.
- **Critérios de Aceitação:**
  - `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` não ultrapassa a borda externa da div em mobile (`360px` a `1440px+`);
  - Nenhum efeito colateral nos demais itens da seção;
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Query string de cache-busting (`?v=`) do CSS incrementada em `index.html`.
  - Validação visual manual necessária: abrir `index.html` e `autor.html` no navegador (mobile 360px, tablet, desktop) para confirmar que o identificador `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` não é cortado nem causa overflow horizontal.

### BUG-06 — Responsividade no mobile na seção OpenRouter (todas as páginas): ajustar as caixas numeradas internas dentro de `<details>...</details>` para que não invadam a borda externa | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** Na seção OpenRouter (todas as páginas), as caixas numeradas internas dentro de `<details>...</details>` invadem a borda externa do container em telas mobile.
- **Especificação da Solução:** Ajustar as regras CSS das caixas numeradas internas em `css/styles.css` para que respeitem a borda externa da div container em mobile.
- **Critérios de Aceitação:**
  - Caixas numeradas internas de `<details>...</details>` não invadem a borda externa do container em mobile (`360px` a `1440px+`);
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Sem regressão visual nas demais seções ou páginas.
  - Validacao visual manual necessaria: abrir `index.html` e `autor.html` no navegador (mobile 360px, tablet, desktop) para confirmar que os cards numerados dentro de `<details>` na seção OpenRouter nao encostam na borda externa ciano e nao ha overflow horizontal.

### BUG-05 — Responsividade da `navbar` no mobile (todas as páginas) | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** A navbar no mobile apresenta dois problemas: (a) exibe o texto `</> SPEC KIT GUIDE` em vez da logo do guia; (b) a badge da versão de release fica colada no ícone de menu.
- **Especificação da Solução:**
  - Criar a pasta `assets/media/` e adicionar a logo transparente `S3K_CC_OP_Guide_Logo_transparente.png`;
  - Substituir o texto `</> SPEC KIT GUIDE` pela imagem da logo em todos os dispositivos, tanto na navbar desktop quanto no drawer mobile;
  - Ajustar o espaçamento entre a badge de versão de release e o ícone de menu no mobile para evitar que fiquem colados;
  - Todo estilo em `css/styles.css`, sem CSS inline.
- **Critérios de Aceitação:**
  - Logo `assets/media/S3K_CC_OP_Guide_Logo_transparente.png` renderizada no lugar do texto `</> SPEC KIT GUIDE` em todos os dispositivos (desktop e drawer mobile);
  - Pasta `assets/media/` criada na raiz do projeto;
  - Badge da versão de release não fica colada no ícone de menu no mobile;
  - Sem CSS inline; todo estilo em `css/styles.css`;
  - Sem regressão visual em desktop (`1440px+`) nem mobile (`360px`).
  - Validacao visual manual necessaria: abrir `index.html` e `autor.html` no navegador (desktop e mobile / WSL) para confirmar que a logo renderiza corretamente e a badge de versao nao fica colada no icone de menu.

### DOCS-03 — Atualizar o `README.md` global: inserir link para o portal em produção entre `🇧🇷 Português do Brasil (pt-BR)` e `Sumário`, separado por linhas horizontais | Status: `[x] Concluído` | Execução: `Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Automático`
- **Contexto / Problema Observado:** O `README.md` global não continha um link direto para o portal em produção, dificultando o acesso dos visitantes à versão publicada do portal.
- **Especificação da Solução:** Atualizado o `README.md` global inserindo um bloco destacado (badge clicável `Portal em Produção — GitHub Pages` no estilo shields.io, centralizado com `div align="center"`) com o link para o portal em produção (`https://idelfrides.github.io/speckit-with-claudecode-openrouter/`), posicionado entre `🇧🇷 Português do Brasil (pt-BR)` e `Sumário`, separado de ambos por linhas horizontais (`---` acima e abaixo). Sem uso do termo "POC" e sem regressões.
- **Critérios de Aceitação:**
  - Link para o portal em produção presente no `README.md`;
  - Link posicionado entre `🇧🇷 Português do Brasil (pt-BR)` e `Sumário`;
  - Separação por linhas horizontais (`---`) acima e abaixo do link;
  - Conteúdo em Português do Brasil (pt-BR);
  - Sem regressão em nenhuma outra seção do `README.md`.

---

## Observações

- Este documento é um **backlog formal** para a Release v1.3.0. Itens concluídos: **FEAT-24, FEAT-25**. Itens pendentes: **FEAT-23, BUG-08, BUG-07, BUG-06, BUG-05, DOCS-03** estão **[Pendente]**.
- Nenhum arquivo da Release v1.2.0 foi alterado por este documento; `specs/001-spec-drive-portal/ISSUES_RELEASE_v120.md` foi mantido 100% intacto.
- Após revisão deste backlog, as melhorias planejadas poderão ser implementadas incrementalmente, respeitando a constituição e o design system do projeto.
