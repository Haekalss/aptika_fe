/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node test harness uses the existing TypeScript compiler. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ts = require('typescript');

for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
    });
    module._compile(outputText, filename);
  };
}

const Module = require('node:module');
const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveWithAlias(request, ...args) {
  if (request.startsWith('@/')) {
    request = path.join(__dirname, '..', 'src', request.slice(2));
  }
  return originalResolveFilename.call(this, request, ...args);
};

const { validateNavRouteTarget } = require('../src/lib/nav-bot/routing/route-registry.ts');
const { matchNavigationIntent } = require('../src/lib/nav-bot/routing/matcher.ts');

const ADDED_IN_FASE3 = [
  '/smki/rekomendasi-keamanan-web',
  '/smki/rekomendasi-keamanan-web/input',
  '/smki/evaluasi-penyedia/baru',
  '/smki/hak-akses-ti/form',
  '/smki/perangkat-pribadi/tambah',
];

test('route hasil audit Fase 3 terdaftar dan tervalidasi', () => {
  for (const routePath of ADDED_IN_FASE3) {
    const target = validateNavRouteTarget(routePath, 'user');
    assert.ok(target, `${routePath} harus terdaftar untuk role user`);
    assert.equal(target.path, routePath);
  }
});

test('matcher mengenali rekomendasi keamanan web yang baru ditambahkan', () => {
  const result = matchNavigationIntent('rekomendasi keamanan web', 'user');
  assert.equal(result.status, 'matched');
  assert.equal(result.target?.path, '/smki/rekomendasi-keamanan-web');
});

test('tambah perangkat pribadi membuka mini form yang sudah ada', () => {
  const result = matchNavigationIntent('tambah perangkat pribadi', 'user');
  assert.equal(result.status, 'short_form');
  assert.equal(result.shortFormKey, 'perangkat-pribadi');
});

test('audit registry --strict bersih (tidak ada drift)', () => {
  const result = spawnSync(
    process.execPath,
    [path.join(__dirname, '..', 'scripts', 'navbot-route-audit.mjs'), '--strict'],
    { encoding: 'utf8' }
  );
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /OK: tidak ada drift/);
});
