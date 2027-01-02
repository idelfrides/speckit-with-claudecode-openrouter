# Spec Kit + Claude Code + OpenRouter Guide -  Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [1.6.0] - 2027-01-02

### Added
- **Backlog da release (`ISSUES_RELEASE_v160.md`):** Criado o arquivo de acompanhamento em ordem **LIFO** em `specs/001-spec-drive-portal/`, registrando as entregas concluídas da `v1.6.0` (`FEAT-28` e `CHANGE-4`).

### Changed
- **Expansão do hook `pre-commit` (`FEAT-28`):** Atualizado `.githooks/pre-commit` para operar também em branches `fix/*` e `hotfix/*` (além de `release/*`), mantendo o gatilho de `CHANGELOG.md` *staged* para executar `scripts/sync-version.mjs` e incluir no `git add` automático os arquivos sincronizados (`js/app.js`, `index.html`, `autor.html`, `README.md`, `CLAUDE.md`).
- **Melhorias no workflow (`CHANGE-4` — *Manual + Automático*):** Refinadas as etapas de `fix` e `hotfix` no `GIT_DEV_WORKFLOW` para cobrir as lacunas identificadas durante o hotfix `v1.5.1`, com parte inicial realizada manualmente e complementos finalizados com auxílio do Claude Code.
- **Governança (`constitution.md`):** Verificada e confirmada a integridade das 4 regras fundamentais de sustentabilidade, preservação de estado, abordagem *Mobile first* e proibição do termo legado.
- **Versão da release:** Atualizado `APP_VERSION` em `js/app.js` para `v1.6.0` e sincronizadas as referências via `scripts/sync-version.mjs`.

---

## [1.5.1] - 2027-01-01

### Fixed
- **Cor do cargo atual em `autor.html` (`hotfix/estilo_cargo_autor`):** Restaurada a cor de acento secundário (`#10B981`) no texto do cargo atual após regressão visual causada pela remoção de CSS inline na auditoria `AUD-01`. A especificidade do seletor foi elevada de `.autor-cargo` (`0,1,0`) para `.card .autor-cargo` (`0,2,0`) em `css/autor_style.css`, evitando a sobrescrita pela regra `.card p` (`0,1,1`) de `css/styles.css` e mantendo conformidade com a regra a) da `constitution.md`.
- **Cache-busting em `autor.html`:** Incrementada a query string de `css/autor_style.css` para garantir o carregamento imediato da correção sem cache antigo.

---

## [1.5.0] - 2027-01-01

### Added
- **Animação de feixes verticais (`FEAT-26`):** Adicionados 9 feixes verticais de luz (`4px`) nas laterais do canvas com animação **GPU-only** e trajetória ajustada para melhor visibilidade.
- **Tooltips CSS customizados (`FEAT-27`):** Implementados tooltips nativos em CSS (*desktop-only*) alinhados ao design system do portal, removidos do logo e do `btn-topo`.
- **Metadados de SEO (`T-15`):** Adicionadas tags `canonical`, Open Graph e Twitter Cards em `index.html` e `autor.html`.
- **Backlog da release (`ISSUES_RELEASE_v150.md`):** Criado o controle LIFO da `v1.5.0` e validadas as regras na `constitution.md`.

### Changed
- **Performance de CSS (`T-08`, `T-09`):** Gradiente de fundo tornado estático, blur dos orbs substituído por `radial-gradient` e cache-busting atualizado.
- **Otimização de assets (`T-06`, `T-07`):** Otimizado o favicon multiescala, gerado o `apple-touch-icon` e convertido o logo para WebP (`160x160`).
- **Footer (`CHANGE-2`):** Mantida a borda luminosa superior e alinhada a linha divisória antes dos links.
- **Automação de versionamento (`CHANGE-3`):** Expandido `scripts/sync-version.mjs` para sincronizar `README.md` (badge, link da tag e título da release) e `CLAUDE.md`, mantendo `CHANGELOG.md` como fonte única somente leitura; atualizado `.githooks/pre-commit` para incluir esses arquivos no `git add` automático em branches `release/*`; substituída a seção comentada antiga (`v1.1.0`) do `README.md` por referência ativa ao `CHANGELOG.md`.
- **Infraestrutura e revisão (`T-17`, `T-19`, `T-20`):** Atualizadas as URLs do repositório renomeado, configurado o CORS no proxy e revisado o `WORKFLOW`.
- **Versão da release:** Atualizado `APP_VERSION` em `js/app.js` de `v1.4.0` para `v1.5.0` e sincronizadas as referências via `sync-version.mjs`.

### Fixed
- **Card Claude Code (`BUG-9`):** Alinhado o glow de hover do card com a cor da borda em repouso.
- **CSS inline (`AUD-01`):** Removidos estilos `style="color:..."` de `index.html` e `autor.html`, movendo-os para classes dedicadas conforme a `constitution.md`.
- **URL de releases (`AUD-02`):** Corrigido o typo em `RELEASES_URL` (`claudezcode-openrouter` → `claudecode-openrouter`) em `js/app.js`.
- **Versão de referência do Node.js (`AUD-04`):** Atualizada de `12.22.9` para `20.x` em `js/data.js`, alinhando com o guia de instalação.
- **Comentário de intervalo (`AUD-07`):** Ajustado o comentário de `HEADLINE_SWAP_INTERVAL_MS` em `js/app.js` para refletir o valor real (`4s`).
- **Seletor CSS morto (`AUD-08`):** Removida/corrigida a regra não utilizada `.hero-conector` em `css/styles.css`.
- **Hook de pre-commit (`AUD-010`):** Alterado `git diff --name-only` para `git diff --cached --name-only` em `.githooks/pre-commit` para inspecionar apenas arquivos staged.

---

## [1.4.0] - 2026-12-29

### Added
- **Matriz de Tecnologias atualizada (`DOCS-04`):** Adicionadas 8 novas tecnologias ao portal após auditoria completa do repositório (*Claude Code for VS Code*, *FastAPI*, *uvicorn*, *httpx*, *python-dotenv*, *Specify CLI*, *Google Fonts* e *Google Analytics 4*), mantendo o padrão visual, links oficiais e o funcionamento do botão Ver Todos / Retrair Todos (`FEAT-21`).
- **Histórico da release (`ISSUES_RELEASE_v140.md`):** Registradas as entregas concluídas e o descarte técnico de `CHANGE-2` e `FEAT-26` (priorização de performance, velocidade de carregamento e zero uso contínuo de GPU/CPU).

### Changed
- **Headlines do Hero (`CHANGE-1`):** Ajustados o estilo, as bordas SVG reais dos cards no Headline 2 e a animação contínua perceptível no Headline 1, respeitando `prefers-reduced-motion` e responsividade *Mobile First*.
- **Governança e regras invioláveis (`constitution.md`):** Consolidadas as regras a)–f) para a release `v1.4.0`, incluindo a proibição do termo legado na regra f).
- **Saneamento das specs pós-`/speckit-analyze` (`spec.md`, `plan.md`, `tasks.md`):** Alinhado o escopo do proxy local `tools/openrouter-proxy/` (`FEAT-16`) em `FR-004`, `plan.md` e `T042`, deixando explícito que se trata de infraestrutura auxiliar de desenvolvimento local, fora do escopo de deploy do portal estático (correção de `C1` e `F1`).
- **Documentação global (`CLAUDE.md`, `README.md`):** Sincronizada a árvore do repositório (`ISSUES_RELEASE_v120.md`–`v140.md` e `tools/openrouter-proxy/`), a lista de tecnologias da `DOCS-04` e as referências de versão para `v1.4.0`.
- **Versão da release:** Atualizado `APP_VERSION` em `js/app.js` de `v1.3.0` para `v1.4.0` e o badge de release no `README.md`.

### Fixed
- **Cache-busting em `autor.html` (`T-01`, `T-14`):** Sincronizadas as referências `css/styles.css?v=74` e `js/data.js?v=1` com `index.html`, evitando carregamento de versões em cache desatualizadas.
- **Limpeza de código em `js/app.js` (`T-10`, `T-11`):** Removida a declaração duplicada de `configurarBtnTopo()` (e seus listeners de scroll) e eliminado o bloco comentado morto de `configurarEstadoAtivoNavbar` (~110 linhas removidas).
- **Segurança do proxy local (`T-16`):** Restrito o endpoint `/admin/reset` em `tools/openrouter-proxy/main.py` para aceitar apenas `127.0.0.1`, `::1` e `localhost` (retornando HTTP `403` para outros hosts).
- **Conformidade com a regra f) (`T-02` a `T-05`):** Removidas ocorrências residuais do termo restrito em `start-portal.bat`, `autor.html`, `js/data.js` e `specs/001-spec-drive-portal/ISSUES-RELEASE_V100.md` (exceção mantida apenas para a URL do repositório remoto no GitHub).

---

## [1.3.0] - 2026-12-28

### Added
- **Hero interativo com badges SVG oficiais (`FEAT-24`):** Alternância suave entre o **Headline 1** (texto) e o **Headline 2** (cards com logos oficiais), com transição coordenada de entrada e saída e animação contínua de flutuação (`@keyframes hero-badge-float`) escalonada por card. Adicionados os ficheiros em `assets/media/`: `speckit-full.svg`, `claude-code.svg` e `openrouter-oficial-brand-color.svg`.
- **Indicador pulsante no badge de versão da navbar (`FEAT-25`):** Animação suave de pulso contínuo na bolinha verde indicadora do badge de versão, mantendo texto e borda estáticos e respeitando `prefers-reduced-motion: reduce`.

### Changed
- **Estado de repouso e hover dos cards do Hero (`FEAT-24`):** Removido o *glow* (`box-shadow` e `filter: drop-shadow`) dos containers `.hero-badge-wrap` e dos ícones internos em repouso, ativando o destaque neon exclusivamente em `:hover` e `:focus-visible`.
- **Saneamento das specs pós-`/speckit-analyze` (`spec.md`, `plan.md`, `tasks.md`, `data-model.md`):** Esclarecido o escopo de `tools/openrouter-proxy/` (`FEAT-16`) em `FR-004` e na estrutura de `plan.md`; consolidados `FR-006` e `SC-006` em `FR-010`; `SC-005` tornado mensurável nos breakpoints `360/768/1024/1440/1920px`; adicionada a tarefa `T042 [FEAT-16]`; corrigida a contagem de fases (`4 phases` → `6 phases`) e nota de entregáveis pós-`v1.0.0`.
- **Versão da release:** Atualizado o badge da navbar e referências de documentação de `v1.2.0` para `v1.3.0`.

### Fixed
- **Tipografia do Headline 1 (`FEAT-24`):** Restaurada a `font-family` original (sans-serif bold) no Headline 1 do Hero, removendo herança de fonte monospace.
- **Responsividade mobile e indicador `.gratuito2026` (`FEAT-24`):** Eliminada a sobreposição do card `OpenRouter` sobre `< 100% GRATUITO >` em `360×800` e corrigido `clamp(2rem, 4.2vw, 1.25rem)` para `clamp(1.1rem, 5vw, 2rem)` mantendo `2rem` no desktop e linha única no mobile.
- **Caminho de exemplo em `data-model.md`:** Corrigido `arquivosEnvolvidos` de `[".specify/memory/spec.md"]` para `["specs/001-spec-drive-portal/spec.md"]`.

---

## [1.2.0] - 2026-12-26

### Added
- **Proxy local OpenRouter com rotação automática de chaves (`FEAT-16`):** Serviço em FastAPI + `httpx` (`tools/openrouter-proxy/main.py`, `requirements.txt`, `.env.example`, `README.md`) que intercepta requisições do Claude Code, descarta o token *placeholder* e injeta a chave real ativa do `.env`, com rotação/failover automático por status HTTP (`200`, `401`/`403`, `429` com *cooldown*, `5xx`), endpoint `/health` com identificadores mascarados e comandos rápidos de diagnóstico (`curl /health`, `tail -f /tmp/openrouter-proxy.log`, `pgrep`, `pkill`).
- **Sincronização de versão automatizada (`FEAT-22`):** Script centralizado de controle de versão (`scripts/sync-version.mjs`) integrado via *pre-commit hook* (`.githooks/pre-commit`, `scripts/setup-hooks.sh`), com badge estilizada da release.
- **Toggle na Matriz de Tecnologias (`FEAT-21`):** Ação **Ver Todos / Retrair Todos** (`css/styles.css`, `js/app.js`) com filtro alinhado às cores do tema.
- **Reposicionamento de tooltip nos ícones de copiar (`FEAT-20`):** Ajuste do *hover* para exibição acima dos ícones de cópia e remoção de tooltip duplicado (`css/styles.css`, `js/app.js`).
- **Controle centralizado e badge da release (`FEAT-19`):** Exibição padronizada e estilizada da versão ativa no portal (`css/styles.css`, `js/app.js`, `index.html`).
- **Nome do portal centralizado e link Autor (`FEAT-18`):** Padronização do título do portal e adição do link para a página do autor (`index.html`, `autor.html`).
- **Integração Google Analytics 4 (`FEAT-15`):** Instrumentação de métricas com a tag `G-DJM08H661L` (`index.html`, `js/app.js`).
- **Documentação da estratégia de proxy local (`DOCS-02`):** Nova seção em `WORKFLOW.md` e entrada resumida com link direto em `README.md`, detalhando o fluxo ponta a ponta (`Fish Shell → Claude Code → Proxy FastAPI → OpenRouter API`), imagem de arquitetura, regras de segurança/isolamento e tabela de diagnóstico.
- **Fluxo Git dedicado (`docs/GIT_DEV_WORKFLOW.md`):** Documentação completa do fluxo de branches, PRs e releases movida para `docs/` e referenciada no `WORKFLOW.md`.
- **Backlog da release v1.2.0 (`specs/001-spec-drive-portal/ISSUES_RELEASE_v120.md`):** Registro técnico das entregas e pendências da release.
- **Checklist de qualidade do proxy (`checklists/openrouter-proxy.md`):** Novo checklist com 15 itens (`CHK001`–`CHK015`) cobrindo completude, clareza, consistência, critérios de aceitação, *edge cases* de failover/*cooldown*, segurança e rastreabilidade entre `spec.md`, `WORKFLOW.md` e `README.md`, todos revisados contra o diff real.

### Changed
- **Estilização e reordenação do guia OpenRouter (`FEAT-17`):** Etapas do guia reestilizadas e reposicionadas antes da seção de variáveis de ambiente (`index.html`, `css/styles.css`).
- **Simplificação de steps duplicados:** Remoção de etapas redundantes na interface e na lógica de renderização (`css/styles.css`, `js/app.js`).
- **Regras de desenvolvimento no `WORKFLOW.md`:** Atualização das diretrizes gerais, diagrama do fluxo, convenção de branches/PRs e referência ao `docs/GIT_DEV_WORKFLOW.md`.
- **Reforço da constituição (`.specify/memory/constitution.md`):** Inclusão das regras de preservação de estado aprovado, garantia de não-piora e revisão obrigatória por subagente revisor.
- **Saneamento das specs (`spec.md`, `plan.md`, `data-model.md`, `tasks.md`):** Correção de inconsistências e duplicações apontadas pelo `/speckit-analyze`, incluindo alinhamento do ID do modelo Opus, remoção de referências órfãs (`A1–A10`, `A5`), reescrita da Phase 5 como validação pós-implementação e referência explícita à `FEAT-16` no `FR-004`.

### Fixed
- **Tooltip *hover* à esquerda (`BUG-04`):** Correção do posicionamento nas divs 2, 5 e 6 do Guia de Instalação (`css/styles.css`).
- **Idempotência do script de versão (`FEAT-22`):** Correção em `scripts/sync-version.mjs` para evitar execuções duplicadas no *pre-commit hook*.

---

## [1.1.0] - 2026-12-11

### Added
- **Botões inteligentes de cópia de comandos (`FEAT-09`):** Ícone vetorial no tema *Cyber Dark Electric Neon* com tooltip dinâmico (`Copiar comando` / `Copiar configuração`), feedback visual de confirmação (`Copiado!`) e exibição responsiva habilitada a partir de tablets e notebooks (`>= 768px`), posicionado no topo direito em cards de comando único e na extremidade direita de cada bloco em cards multi-comando.
- **Ação em lote na Checklist de Progresso (`FEAT-10`):** Botão dinâmico **`Marcar Tudo`** (Ciano Neon) e **`Desmarcar Tudo`** (Âmbar Neon) com persistência no `localStorage`.
- **Documentação de fluxo de desenvolvimento (`WORKFLOW.md`):** Formalização do fluxo de branches (`feature/develop` para features, `main` para correções e `release/*`), regras de `Squash and merge`, sincronização via `cherry-pick` e checklist de consolidação da release.

### Changed
- **Visual e tipografia da Checklist de Progresso (`FEAT-14`):** Novo acabamento glassmórfico diferenciado para o painel de progresso e aumento do tamanho da fonte dos itens para facilitar a leitura.
- **Tipografia fluida nas badges de seção (`FEAT-13`):** Ajuste responsivo via `clamp()` nas pílulas identificadoras das seções para evitar quebras excessivas de linha em smartphones, além da correção ortográfica em `"RELEVÂNCIA DA COMBINAÇÃO"`.
- **Refinamentos gerais de interface e ativos (`FEAT-11`):** Ajustes visuais de estilo, atualização do caminho do logotipo, referências de URL da `v1.0.0` e atualização do `README.md` com o status das entregas da `v1.1.0`.

### Fixed
- **Captura e fallback da área de transferência (`BUG-01` / `FEAT-09`):** Correção do clique no ícone SVG e implementação de fallback seguro para garantir que a cópia funcione em 100% dos cards e ambientes (HTTPS e local).
- **Sincronização bidirecional da checklist (`FEAT-10`):** O checkbox *"Marcar como explorado"* dentro do card de comando selecionado agora reflete imediatamente as ações executadas pelo botão **Marcar Tudo / Desmarcar Tudo**.
- **Posicionamento das notificações toast:** Alerta de confirmação reposicionado para a parte superior da tela, evitando sobreposição na área inferior.
- **Alternância de estado nos Requisitos do Sistema (`BUG-02`):** O indicador do acordeão agora alterna texto e cor conforme o estado (`Clique para expandir` em Ciano Neon ↔ `Clique para encolher` em Âmbar Neon).
- **Barra de navegação fixa no mobile (`BUG-03`):** Correção do posicionamento da `navbar` para permanecer sempre fixa no topo da tela em todas as resoluções (`360px` a `1440px+`).

### Removed
- **Limpeza de diretórios e arquivos obsoletos:** Remoção das pastas legadas de *design systems* (`design-system-*`) e de arquivos temporários não utilizados no portal.

---

## [1.0.0] - 2026-12-09

### Adicionado
- **Portal Interativo Spec Kit Guide (`index.html`):** Guia prático completo em português (`pt-BR`) sobre *Spec-Driven Development* (SDD) integrando GitHub Spec Kit, Claude Code CLI e OpenRouter (`:free`).
- **Identidade Visual *Cyber Dark Electric Neon* (`css/styles.css`):** Tema escuro dedicado (`#050811`) com acentos em ciano neon (`#00F0FF`), superfícies translúcidas e layout responsivo (`360px` a `1440px+`).
- **Pipeline Interativo SDD (`js/data.js`, `js/app.js`):** Diagrama navegável com os 9 comandos `/speckit-*` (`constitution`, `specify`, `clarify`, `plan`, `checklist`, `tasks`, `analyze`, `converge`, `implement`) e descrições detalhadas.
- **Requisitos do Sistema & Instalação:** Bloco colapsável organizado em *Obrigatórios*, *Recomendados* e *Opcionais*, acompanhado do passo a passo de instalação (`uv`, `specify-cli` e Claude Code CLI).
- **Setup Gratuito OpenRouter:** Guia completo de configuração com as **8 variáveis de ambiente** e seleção de modelos gratuitos (`:free`) sem custos de assinatura de API.
- **Laboratório Prático & Checklist de Progresso:** Exemplos reais de prompts estruturados e checklist interativa com persistência automática no navegador via `localStorage`.
- **Matriz de Tecnologias & Navegação:** Catálogo filtrável das ferramentas do ecossistema, menu superior com *scroll-spy* persistente e página dedicada do autor (`autor.html` + `css/autor_style.css`).
- **Documentação & Governança:** `README.md` global com sumário navegável, especificações técnicas em `specs/001-spec-drive-portal/`, diretrizes de contexto em `CLAUDE.md` e licença MIT (`LICENSE`).

### Corrigido / Mitigado
- **`BUG-01` (Mitigação Temporária):** Comentados os botões *"Copiar comando"* e *"Copiar configuração"* no `index.html` devido a falha intermitente de cópia em parte dos cards, preservando a integridade visual da interface até a correção definitiva na `v1.1.0`.


[Unreleased]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/compare/v1.0.0...HEAD
[1.6.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/15
[1.5.1]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/12
[1.5.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/11
[1.4.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/9
[1.3.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/7
[1.2.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/5
[1.1.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/2
[1.0.0]: https://github.com/idelfrides/speckit-with-claudecode-openrouter/pull/1