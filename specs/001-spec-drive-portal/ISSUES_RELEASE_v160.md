<!-- Sync Impact Report (temporary scratch material — remove before commit)
Version change: none → 1.0.0 (initial ratification)
Modified principles: none (all 5 principles newly defined from user input)
Added sections: none
Removed sections: none
Follow-up TODOs: none
-->
# Backlog & Melhorias — Release v1.6.0

**Branch**: `feature/melhorias_v6`
**Data**: 2027-01-02
**Status**: Planejado — backlog de melhorias e documentação para a Release v1.6.0 do portal Spec Kit + Claude Code + OpenRouter Guide, após a conclusão da v1.5.0 na branch `feature/melhorias_v5`.
**Contexto**: Este documento registra os itens planejados para a Release v1.6.0. Nenhum arquivo de código (`index.html`, `css/`, `js/` nem artefatos da v1.5.0) é alterado por este documento; ele serve apenas como registro de backlog para implementação posterior.

---

## Convenções adotadas

- **Ordem LIFO (Last In, First Out):** os itens mais recentes ficam sempre no topo do arquivo.
- **Numeração contínua:** continuação da Release v1.5.0 (`FEAT-27` → `FEAT-28`+, `BUG-09` → `BUG-10`+, `CHANGE-2` → `CHANGE-3`/`CHANGE-4`+; novos prefixos conforme necessário).
- **Flag de execução obrigatória:** cada item informa `Execução: [Manual | Automático]`, preenchida quando o item for concluído.
- **Regras Invioláveis (constitution.md):** nenhuma alteração regressa as alíneas a)–f) nem os itens de preservação/não-regressão; em particular, a proibição do termo `POC` (alínea f) se aplica a este documento e a todos os itens aqui listados.

---

### FEAT-28 — Expandir a operação de `.githooks/pre-commit` para branches `fix/*` e `hotfix/*` | Status: `[x] Concluído` | Execução: `Manual`

- **Status:** `[x] Concluído`
- **Execução:** `Manual`
- **Contexto / Problema Observado:** O `.githooks/pre-commit` da automação de versão (`scripts/sync-version.mjs`) opera atualmente em branches `release/*`, deixando as branches de correção (`fix/*` e `hotfix/*`) fora do fluxo de staging automático dos arquivos afetados pelo commit de correção.
- **Especificação da Solução:** Estender `.githooks/pre-commit` para que, em branches `fix/*` e `hotfix/*`, execute o `git add` automático dos arquivos alterados pelo commit de correção, mantendo o `CHANGELOG.md` staged quando aplicável e respeitando o `.gitignore` (sem adicionar chaves reais nem a pasta `EXPERIMENTS/`).
- **Critérios de Aceitação:**
  - `.githooks/pre-commit` detecta branches `fix/*` e `hotfix/*` além de `release/*`;
  - `git add` automático executado nos arquivos alterados nessas branches;
  - Sem regressão na operação existente para `release/*`;
  - Zero ocorrências do termo proibido (`POC`) no hook e scripts relacionados.

### CHANGE-4 `[Manual + Automático]` — Melhorias nas etapas de `fix` e `hotfix` no `GIT_DEV_WORKFLOW` | Status: `[x] Concluído` | Execução: `Manual + Automático`

- **Status:** `[x] Concluído`
- **Execução:** `Manual + Automático`
- **Contexto / Problema Observado:** O `GIT_DEV_WORKFLOW` (ou `WORKFLOW.md`) documenta o fluxo de branches para funcionalidades (`feature/*`), mas as etapas de `fix/*` e `hotfix/*` precisam de melhorias de clareza e padronização (destino do PR, merge Squash and merge, atualização do `CHANGELOG.md`, tag semântica e `cherry-pick` de volta para `feature/develop`).
- **Especificação da Solução:** Revisar e aprimorar a seção de `fix/*` e `hotfix/*` no `GIT_DEV_WORKFLOW`/`WORKFLOW.md`, alinhando-a ao fluxo consolidado (PR com destino `main`, merge Squash and merge, atualização do `CHANGELOG.md`, criação de tag na `main` e `cherry-pick` do commit de correção de volta para `feature/develop`).
- **Critérios de Aceitação:**
  - Etapas de `fix/*` e `hotfix/*` documentadas de forma clara e padronizada;
  - Alinhamento com as Regras Consolidadas da constitution.md (sem regressão);
  - Execução inicial manual pelo autor; complementos no `GIT_DEV_WORKFLOW` finalizados com auxílio do Claude Code;
  - Zero ocorrências do termo proibido (`POC`).

- **Observação de Execução:** Parte inicial realizada manualmente pelo autor; complementos no `GIT_DEV_WORKFLOW.md` finalizados com auxílio do Claude Code.

---

**Version**: 1.0.0 | **Ratified**: 2027-01-02 | **Last Amended**: —
