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
//  4. É idempotente: rodar duas vezes com o mesmo CHANGELOG.md não gera
//     alterações extras.
// ============================================================================
import { readFileSync, writeFileSync } from 'fs';

const CHANGELOG_PATH = 'CHANGELOG.md';
const JS_PATH = 'js/app.js';
const HTML_PATHS = ['index.html', 'autor.html'];

// Regex para capturar a primeira versão semântica em cabeçalhos tipo:
//   ## [1.2.0] - 2026-12-26
// Ignora cabeçalhos como "## Unreleased".
const VERSION_HEADER_RE = /^##\s*\[?v?(\d+\.\d+\.\d+)\]?/m;

function readText(path) {
  return readFileSync(path, 'utf8');
}

function writeText(path, text) {
  writeFileSync(path, text, 'utf8');
}

function extractVersion(changelogText) {
  const match = changelogText.match(VERSION_HEADER_RE);
  if (!match) {
    return null;
  }
  return match[1]; // ex.: '1.2.0'
}

function formatVersion(version) {
  return `v${version}`; // ex.: 'v1.2.0'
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

function main() {
  const changelog = readText(CHANGELOG_PATH);
  const versionNoV = extractVersion(changelog);

  if (!versionNoV) {
    console.error('ERRO: Nenhuma versão semântica válida encontrada no CHANGELOG.md.');
    console.error('Esperado um cabeçalho tipo: ## [1.2.0] - 2026-12-26');
    process.exit(1);
  }

  const versionFull = formatVersion(versionNoV); // ex.: 'v1.2.0'
  let changed = false;

  // 1. Atualiza js/app.js
  const jsText = readText(JS_PATH);
  const newJsText = updateAppVersion(jsText, versionFull);
  if (newJsText !== jsText) {
    writeText(JS_PATH, newJsText);
    changed = true;
    console.log(`  Atualizado ${JS_PATH}: APP_VERSION = ${versionFull}`);
  } else {
    console.log(`  ${JS_PATH}: já sincronizado (APP_VERSION = ${versionFull})`);
  }

  // 2. Atualiza HTMLs (cache-busting ?v=)
  for (const htmlPath of HTML_PATHS) {
    const htmlText = readText(htmlPath);
    const newHtmlText = updateCacheBust(htmlText, versionNoV);
    if (newHtmlText !== htmlText) {
      writeText(htmlPath, newHtmlText);
      changed = true;
      console.log(`  Atualizado ${htmlPath}: ?v=${versionNoV}`);
    } else {
      console.log(`  ${htmlPath}: já sincronizado (?v=${versionNoV})`);
    }
  }

  if (!changed) {
    console.log('Versão já sincronizada.');
  } else {
    console.log(`Versão detectada: ${versionFull} (arquivos atualizados acima).`);
  }
}

main();
