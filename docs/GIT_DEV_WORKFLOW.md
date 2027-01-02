# Git Flow Interno — Spec Kit Guide


## 0. Regras Gerais
- **Nunca commitar diretamente** em `main` nem em `feature/develop`; todo código passa por Pull Request.
- **Git hooks:** ativar os hooks versionados com `./scripts/setup-hooks.sh` (configura `core.hooksPath .githooks`). O hook `pre-commit` dispara em `release/*`, `fix/*` e `hotfix/*` quando `CHANGELOG.md` está staged, sincronizando `APP_VERSION` e o cache-busting automaticamente.
- **Estratégia de merge:**
  - `feature/*` → `feature/develop` e `fix/*` → `main` usam **Squash and merge** (nenhum *merge commit* direto).
  - `hotfix/*` → `main` usa **Squash and merge** (nenhum *merge commit* direto).
  - `release/*` → `main` e `main` → `feature/develop` usam **Rebase Fast-forward**.
- **Tags semânticas** seguem o formato `vX.Y.Z` (versionamento semântico) e são sempre anotadas (`git tag -a`).


## 1. Branches
- **`main`**: estado produtivo (publicado no GitHub Pages).
- **`feature/develop`**: integração contínua de novas funcionalidades.

## 2. Naming
| Tipo | Padrão | Exemplo |
| :--- | :--- | :--- |
| **Feature** | `feature/<id>-descricao` | `feature/melhorias_v2` / `feature/feat15-search-filter` |
| **Hotfix** | `hotfix/<id>-descricao` | `hotfix/bug04-navbar-overflow` |
| **Fix** | `fix/<id>-descricao` | `fix/bug04-navbar-overflow` |
| **Release** | `release/<versao>` | `release/1.2.0` |
| **Refactor** | `refactor/<descricao>` | `refactor/app-state-sync` |
| **Chore** | `chore/<descricao>` | `chore/update-workflow-docs` |
| **Experiment** | `exp/<descricao>` *(opcional)* | `exp/ollama-local-benchmark` |

## 3. Commits
- **Conventional Commits:** `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `perf:`, `test:`, `build:`.
- **Exemplo:** `feat(workflow): adicionar guia completo em GIT_WORKFLOW.md`
- **Regra de integração:** Sempre usar **Squash and merge** em `feature/*`, `fix/*` e `hotfix/*` para manter um único commit final limpo no histórico.

## 4. Pull Requests
**Checklist obrigatório:**
- Descrever **What / Why / Impact / Rollback**.
- Descrever entrada de changelog (**categoria + frase** clara voltada ao usuário).
- Aplicar labels coerentes (**Feat / Fix / Hotfix / Chore / Refactor / Docs**).

## 5. Changelog (`CHANGELOG.md`)
- **Features (`feature/*`):** **NÃO** editar o arquivo `CHANGELOG.md` na branch de feature. Apenas descrever as mudanças na PR.
- **Releases (`release/*`):** consolidar as descrições das PRs cherry-pickadas para a nova versão.
- **Fix (`fix/*`):** atualizar diretamente no `CHANGELOG.md` (nova versão patch).
- **Hotfix (`hotfix/*`):** atualizar diretamente no `CHANGELOG.md` (nova versão patch, correção urgente em produção).
- **Cabeçalhos padrão ([Keep a Changelog 1.1.0](https://keepachangelog.com/pt-BR/1.1.0/)):** `Added` / `Changed` / `Deprecated` / `Fixed` / `Removed` / `Security`.

## 6. Feature Flow
0. Sincronizar a feature/develop com main
1. `git checkout feature/develop`
2. `git pull`
3. `git checkout -b feature/melhorias_v2`
4.  Desenvolvimento da sua funcionalidade
5. `git commit -m "feat(workflow): adicionar GIT_WORKFLOW.md e atualizar diagrama"`
6. `git push -u origin feature/melhorias_v2`
7.  PR feature/melhorias_v2 -> feature/develop (Squash)
8.  Próxima etapa é criar uma release/xyz -> main


## 7. Release Flow
1. `git checkout main && git pull`
2. `git checkout -b release/x.y.z`
3. `git cherry-pick -x <sha>` nos commits aprovados (em ordem lógica de dependência)   
3.1 `git push -u origin HEAD`  
3.2 Criar PR release/x.y.z -> main  e depois copiar a url do PR para adicionar na última seção de CHANGELOG.md no passo seguinte 
4. Atualizar o `CHANGELOG.md` (promover entradas consolidadas)       
4.1. Add  `git add CHANGELOG.md` (adicionar as entradas consolidadas ao git stage)
5. Commit: `git commit -m "chore(release): prepare x.y.z"`
   - **Nota:** Com o hook `pre-commit` ativado (`git config core.hooksPath .githooks`), basta atualizar o `CHANGELOG.md` e executar este commit. O hook `pre-commit` dispara automaticamente (em branches `release/*`, `fix/*` e `hotfix/*` com `CHANGELOG.md` staged), executa `scripts/sync-version.mjs` e sincroniza `APP_VERSION` no `js/app.js` e o `?v=` do cache-busting em `index.html` e `autor.html` — tudo no mesmo commit. Dessa forma, a tag anotada `vx.y.z` (passo 6) e o fast-forward na `main` (passo 8) saem 100% sincronizados.                       

6. Tag anotada: `git tag -a vx.y.z -m "Release x.y.z"`
7. Push branch + tag: `git push origin release/x.y.z --tags`
8. Fast-forward `main` ← `release/x.y.z` (PR `release/x.y.z` → `main`)
9. Merge `main` → `feature/develop` (sincronizar changelog e histórico)

## 8. Fix Flow (`fix/*`)
1. Branch: `fix/<id>-descricao` (criada a partir da `main`)
2. Código + entrada no `CHANGELOG.md` (direto em nova versão patch)
3. PR `fix/<id>-descricao` → `main` (**Squash and merge**)
4. Tag anotada `vX.Y.(Z+1)` na `main`
5. Cherry-pick `-x` do commit de correção para `feature/develop` (sincronizar changelog e histórico)
   - **Nota:** com o hook `pre-commit` ativado (`git config core.hooksPath .githooks`), o commit em `fix/*` com `CHANGELOG.md` staged dispara automaticamente `scripts/sync-version.mjs`, sincronizando `APP_VERSION` no `js/app.js` e o `?v=` do cache-busting em `index.html` e `autor.html` no mesmo commit.

## 8b. Hotfix Flow (`hotfix/*`)
1. Branch: `hotfix/<id>-descricao` (criada a partir da `main`)
2. Código + entrada no `CHANGELOG.md` (direto em nova versão patch)
3. PR `hotfix/<id>-descricao` → `main` (**Squash and merge**)
4. Tag anotada `vX.Y.(Z+1)` na `main`
5. Cherry-pick `-x` do commit de correção para `feature/develop` (sincronizar changelog e histórico)
   - **Nota:** com o hook `pre-commit` ativado (`git config core.hooksPath .githooks`), o commit em `hotfix/*` com `CHANGELOG.md` staged dispara automaticamente `scripts/sync-version.mjs`, sincronizando `APP_VERSION` no `js/app.js` e o `?v=` do cache-busting em `index.html` e `autor.html` no mesmo commit.
   - **Diferença para o Fix:** o hotfix é uma correção urgente em produção; o fix é uma correção comum não urgente.

## 9. Versionamento (SemVer)
| Caso | Incremento |
| :--- | :--- |
| **Nova feature compatível** | **Minor** (`x.Y.z`) |
| **Bug fix / ajuste interno** | **Patch** (`x.y.Z`) |
| **Mudança breaking** | **Major** (`X.y.z`) |

## 10. Cherry-pick Regras
- Sempre usar `git cherry-pick -x <sha>` (preserva a referência ao commit de origem).
- **Ordem:** dependências primeiro.
- Evitar cherry-pick de commits incompletos ou revertidos.

## 11. Tags
- **Formato:** `vX.Y.Z`
- **Sempre anotadas:** `git tag -a v1.2.0 -m "Release 1.2.0"`
- **Nunca refazer** (proibido `git tag -f`).

## 12. Merge Strategy
| De | Para | Tipo |
| :--- | :--- | :--- |
| `feature/*` | `feature/develop` | **Squash** |
| `fix/*` | `main` | **Squash** |
| `hotfix/*` | `main` | **Squash** |
| `release/*` | `main` | **Rebase Fast-forward** |
| `main` | `feature/develop` | **Rebase Fast-forward** |

## 13. Rollback
- **Release:** `git revert <sha-do-release>`
- **Fix revertido:** criar nova branch `revert/fix-<id>` → PR → nova tag patch.
- **Hotfix revertido:** criar nova branch `revert/hotfix-<id>` → PR → nova tag patch.

## 14. Do / Don't
### Do:
- Escrever mensagens claras (`feat(...): ...`).
- Revisar o diff do release commit (deve conter **somente** `CHANGELOG.md` + versão).
- Usar `-x` em todos os cherry-picks.

### Don't:
- Fazer `force push` em `main`, `feature/develop` ou `release/*`.
- Fazer `rebase` após criar uma tag.
- Alterar o `CHANGELOG.md` dentro de cada branch de feature.

## 15. Exemplos Práticos

### Exemplo de Feature Flow:
```bash

# 0. Sincronizar a feature/develop com main

# 1. Partir da base de desenvolvimento
git checkout feature/develop
git pull

# 2. Criar a branch da funcionalidade
git checkout -b feature/melhorias_v2

# 3. Desenvolver e revisar seu trabalho

# 4. Adicionar os arquivos editados, novos, removidos um por um para staging area
git add [FULLPATH_OF_FILE]

# 5. Commitar (commit de feature, antes do squash da PR) e enviar para remote
git commit -m "feat(workflow): adicionar GIT_DEV_WORKFLOW.md e atualizar diagrama"
git push -u origin feature/melhorias_v2

# 6. Abrir Pull Request contra feature/develop com merge "Squash and merge"

# 7. Após revisão e o merge, promover para produção (main), para isso  -->  Próxima etapa é criar uma release/xyz -> main
```

### Exemplo de Release Flow:
```bash
git checkout main
git pull
git checkout -b release/1.2.0
git cherry-pick -x a1b2c3d
git cherry-pick -x d4e5f6g
git push -u origin HEAD
# Criar PR release/x.y.z -> main  e depois copiar a url do PR para adicionar na última seção de CHANGELOG.md no passo seguinte 
# editar e atualiar CHANGELOG.md 
git add CHANGELOG.md
git commit -m "chore(release): prepare 1.2.0"
git tag -a v1.2.0 -m "Release 1.2.0"
git push origin release/1.2.0 --tags

```

### Exemplo de Fix Flow (`fix/*`):
```bash
git switch main && git pull origin
git switch -c fix/navbar-mobile-overflow
# Aplicar ajustes necessários
# Editar e atualizar CHANGELOG.md conforme o padrão estabelecido no mesmo
git add CHANGELOG.md
git commit -m "chore(changelog): Sincronização de Versão"

# Adicionar os arquivos editados, novos, removidos um por um para staging area
git add [FULLPATH_OF_FILE]
git commit -m "fix(navbar): corrigir alinhamento em telas 360px"
git push -u origin HEAD
# Criar PR fix/navbar-mobile-overflow -> main (Squash)
# Quando o PR for mergeado na main:
git switch main && git pull origin
git tag -a vX.Y.(Z+1) -m "Fix vX.Y.(Z+1) - <descricao>"
git push origin vX.Y.(Z+1)

   - **Nota:** com o hook `pre-commit` ativado, o commit em `fix/*` com `CHANGELOG.md` staged dispara automaticamente `scripts/sync-version.mjs`, sincronizando `APP_VERSION` no `js/app.js` e o `?v=` do cache-busting em `index.html` e `autor.html` no mesmo commit.
```

### Exemplo de Hotfix Flow (`hotfix/*`):
```bash
git switch main && git pull origin
git switch -c hotfix/critico-login-falha
# Aplicar ajustes necessários (correção urgente em produção)
# Editar e atualizar CHANGELOG.md conforme o padrão estabelecido no mesmo
git add CHANGELOG.md
git commit -m "chore(changelog): Sincronização de Versão"

# Adicionar os arquivos editados, novos, removidos um por um para staging area
git add [FULLPATH_OF_FILE]
git commit -m "hotfix(login): corrigir falha de autenticação em produção"
git push -u origin HEAD
# Criar PR hotfix/critico-login-falha -> main (Squash)
# Quando o PR for mergeado na main:
git switch main && git pull origin
git tag -a vX.Y.(Z+1) -m "Hotfix vX.Y.(Z+1) - <descricao>"
git push origin vX.Y.(Z+1)

   - **Nota:** com o hook `pre-commit` ativado, o commit em `hotfix/*` com `CHANGELOG.md` staged dispara automaticamente `scripts/sync-version.mjs`, sincronizando `APP_VERSION` no `js/app.js` e o `?v=` do cache-busting em `index.html` e `autor.html` no mesmo commit.
``` 