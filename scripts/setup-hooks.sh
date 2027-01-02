#!/usr/bin/env bash
# ============================================================================
# scripts/setup-hooks.sh — Ativa os Git hooks versionados (.githooks/).
#
# Como a pasta .git/hooks/ não é versionada pelo Git, este script configura
# o Git para usar .githooks/ como diretório de hooks do repositório.
#
# Uso:
#   ./scripts/setup-hooks.sh
# ============================================================================
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "Configurando core.hooksPath para .githooks..."
git -C "$REPO_ROOT" config core.hooksPath .githooks

echo ""
echo "Hooks ativados com sucesso em: $REPO_ROOT/.githooks/"
echo "Lista de hooks disponíveis:"
ls -1 "$REPO_ROOT/.githooks/" 2>/dev/null || echo "  (nenhum hook encontrado)"
echo ""
echo "O hook pre-commit dispara em branches release/*, fix/* e hotfix/* com CHANGELOG.md staged."
