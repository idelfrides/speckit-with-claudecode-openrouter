#!/usr/bin/env node
// ============================================================================
// scripts/sync-version.mjs — Sincroniza APP_VERSION com o CHANGELOG.md
// Útil durante o Release Flow (release/x.y.z).
//
// Executa apenas em branches release/* com CHANGELOG.md staged.
//
// Funcionamento:
//  1. Lê CHANGELOG.md e extrai a primeira versão semântica (x.y.z),
//     ignorando cabeçalhos como "Unreleased".
//  2. Atualiza APP_VERSION no js/app.js para 'vx.y.z'.
//  3. Atualiza o query param ?v= da tag <script src="js/app.js..."> em
//     index.html e autor.html para ?v=x.y.z.
//  4. Atualiza o badge shields.io e o link de tag no README.md.
//  5. Atualiza a seção da release atual no README.md.
//  6. Atualiza o título e o subtítulo de estrutura em CLAUDE.md.
//  7. É idempotente: rodar duas vezes com o mesmo CHANGELOG.md não gera
//     alterações extras.
//
// Arquivos ignorados (apenas leitura ou históricos): CHANGELOG.md,
// ISSUES_RELEASE_*.md, .claude/skills/, .specify/.
// ============================================================================
import { readFileSync, writeFileSync } from 'fs';

const CHANGELOG_PATH = 'CHANGELOG.md';
const JS_PATH = 'js/app.js';
const HTML_PATHS = ['index.html', 'autor.html'];
const README_PATH = 'README.md';
const CLAUDE_PATH = 'CLAUDE.md';

const VERSION_HEADER_RE = /^##\s*\[?v?(\d+\.\d+\.\d+)\]?/m;

function readText(path) { return readFileSync(path, 'utf8'); }
function writeText(path, text) { writeFileSync(path, text, 'utf8'); }

function extractVersion(changelogText) {
  const match = changelogText.match(VERSION_HEADER_RE);
  if (!match) return null;
  return match[1]; // ex.: '1.2.0'
}

function formatVersion(version) { return `v${version}`; // ex.: 'v1.2.0'
}

function updateAppVersion(jsText, versionFull) {
  // Verifica primeiro se a constante existe (evita falso erro de idempotência).
  if (!/const APP_VERSION = 'v\d+\.\d+\.\d+';/.test(jsText)) {
    throw new Error('Não foi possível encontrar a constante APP_VERSION no js/app.js');
  }
  // Substitui: const APP_VERSION = 'v1.1.0';  ->  const APP_VERSION = 'v1.2.0';
  return jsText.replace(
    /const APP_VERSION = 'v\d+\.\d+\.\d+';/,
    `const APP_VERSION = '${versionFull}';`
  );
}

function updateCacheBust(htmlText, versionNoV) {
  // Verifica primeiro se a tag existe (evita falso erro de idempotência).
  if (!/<script src="js\/app\.js\?v=[^"]*">/.test(htmlText)) {
    throw new Error('Não foi possível encontrar a tag <script src="js/app.js..."> no HTML');
  }
  // Substitui: <script src="js/app.js?v=11">  ->  <script src="js/app.js?v=1.2.0">
  return htmlText.replace(
    /<script src="js\/app\.js\?v=[^"]*">/,
    `<script src="js/app.js?v=${versionNoV}">`
  );
}

function updateReadmeBadge(readmeText, versionNoV) {
  if (!/release-v\d+\.\d+\.\d+-blue/.test(readmeText)) {
    throw new Error('Não foi possível encontrar o badge release-vX.Y.Z-blue no README.md');
  }
  return readmeText.replace(/release-v\d+\.\d+\.\d+-blue/g, `release-v${versionNoV}-blue`);
}

function updateReadmeTagLink(readmeText, versionNoV) {
  if (!/releases\/tag\/v\d+\.\d+\.\d+/.test(readmeText)) {
    throw new Error('Não foi possível encontrar o link releases/tag/vX.Y.Z no README.md');
  }
  return readmeText.replace(/releases\/tag\/v\d+\.\d+\.\d+/g, `releases/tag/v${versionNoV}`);
}

function updateReadmeSection(readmeText, versionNoV) {
  if (!/Fluxo de Trabalho com Spec Kit Executado nesta Release v\d+\.\d+\.\d+/.test(readmeText)) {
    throw new Error('Não foi possível encontrar a seção da release atual no README.md');
  }
  return readmeText.replace(
    /Fluxo de Trabalho com Spec Kit Executado nesta Release v\d+\.\d+\.\d+/,
    `Fluxo de Trabalho com Spec Kit Executado nesta Release v${versionNoV}`
  );
}

function updateClaudeTitle(claudeText, versionNoV) {
  if (!/\(Release v\d+\.\d+\.\d+\)/.test(claudeText)) {
    throw new Error('Não foi possível encontrar o título "(Release vX.Y.Z)" no CLAUDE.md');
  }
  return claudeText.replace(/\(Release v\d+\.\d+\.\d+\)/g, `(Release v${versionNoV})`);
}

function updateClaudeSubtitle(claudeText, versionNoV) {
  if (!/## Estrutura de Ficheiros \(Release v\d+\.\d+\.\d+\)/.test(claudeText)) {
    throw new Error('Não foi possível encontrar o subtítulo "## Estrutura de Ficheiros (Release vX.Y.Z)" no CLAUDE.md');
  }
  return claudeText.replace(
    /## Estrutura de Ficheiros \(Release v\d+\.\d+\.\d+\)/,
    `## Estrutura de Ficheiros (Release v${versionNoV})`
  );
}

function main() {
  const changelog = readText(CHANGELOG_PATH);
  const versionNoV = extractVersion(changelog);

  if (!versionNoV) {
    console.error('ERRO: Nenhuma versão semântica válida encontrada no CHANGELOG.md.');
    console.error('Esperado um cabeçalho tipo: ## [1.2.0] - 2026-12-26');
    process.exit(1);
  }

  const versionFull = formatVersion(versionNoV); // ex.: 'v1.2.0'
  const updated = [];
  const synced = [];

  // 1. js/app.js
  const jsText = readText(JS_PATH);
  const newJsText = updateAppVersion(jsText, versionFull);
  if (newJsText !== jsText) { writeText(JS_PATH, newJsText); updated.push(JS_PATH); }
  else synced.push(JS_PATH);

  // 2. HTMLs (cache-busting ?v=)
  for (const htmlPath of HTML_PATHS) {
    const htmlText = readText(htmlPath);
    const newHtmlText = updateCacheBust(htmlText, versionNoV);
    if (newHtmlText !== htmlText) { writeText(htmlPath, newHtmlText); updated.push(htmlPath); }
    else synced.push(htmlPath);
  }

  // 3. README.md (badge, link de tag e seção da release)
  const readmeText = readText(README_PATH);
  let newReadmeText = readmeText;
  newReadmeText = updateReadmeBadge(newReadmeText, versionNoV);
  newReadmeText = updateReadmeTagLink(newReadmeText, versionNoV);
  newReadmeText = updateReadmeSection(newReadmeText, versionNoV);
  if (newReadmeText !== readmeText) { writeText(README_PATH, newReadmeText); updated.push(README_PATH); }
  else synced.push(README_PATH);

  // 4. CLAUDE.md (título e subtítulo)
  const claudeText = readText(CLAUDE_PATH);
  let newClaudeText = claudeText;
  newClaudeText = updateClaudeTitle(newClaudeText, versionNoV);
  newClaudeText = updateClaudeSubtitle(newClaudeText, versionNoV);
  if (newClaudeText !== claudeText) { writeText(CLAUDE_PATH, newClaudeText); updated.push(CLAUDE_PATH); }
  else synced.push(CLAUDE_PATH);

  console.log('\n--- Resumo da sincronização de versão ---');
  console.log(`Versão detectada: ${versionFull}`);
  if (updated.length) {
    console.log('Atualizados:');
    for (const f of updated) console.log(`  - ${f}`);
  } else {
    console.log('Atualizados: (nenhum)');
  }
  if (synced.length) {
    console.log('Já sincronizados:');
    for (const f of synced) console.log(`  - ${f}`);
  } else {
    console.log('Já sincronizados: (nenhum)');
  }
  console.log('----------------------------------------\n');
}

main();
