/* eslint-disable @typescript-eslint/no-require-imports -- Standalone Node test harness uses the existing TypeScript compiler. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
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

const { matchNavigationIntent } = require('../src/lib/nav-bot/routing/matcher.ts');
const { isGreetingOrCasualQuery } = require('../src/lib/nav-bot/llm/guardrails.ts');
const { suggestNavRouteWithLlm } = require('../src/lib/nav-bot/llm/llm-suggest.ts');

// Regresi: screenshot bug — user mengetik "halo", bot membalas
// "Saya arahkan ke halaman Dashboard Utama." (seharusnya sapaan chat).

test('sapaan "halo" adalah balasan terminal, bukan navigasi', () => {
  const result = matchNavigationIntent('halo', 'user');
  assert.equal(result.status, 'chat');
  assert.equal(result.terminalReply, true);
  assert.match(result.reply, /Halo!/);
  assert.equal(result.target, undefined);
});

test('varian sapaan lain juga terminal', () => {
  for (const query of ['hai', 'halo bot', 'apa kabar?', 'siapa kamu?', 'terima kasih', 'bantuan', 'oke']) {
    const result = matchNavigationIntent(query, 'user');
    assert.equal(result.status, 'chat', `${query}: harus chat`);
    assert.equal(result.terminalReply, true, `${query}: harus terminalReply`);
    assert.ok(result.reply, `${query}: harus punya balasan`);
  }
});

test('sapaan yang diikuti tujuan nyata tetap dinavigasikan (bukan terminal)', () => {
  const result = matchNavigationIntent('halo buka nota dinas', 'user');
  assert.equal(result.status, 'matched');
  assert.equal(result.target?.path, '/administrasisurat/nota-dinas');
  assert.notStrictEqual(result.terminalReply, true);
});

test('guardrail helper mengenali sapaan', () => {
  assert.equal(isGreetingOrCasualQuery('halo'), true);
  assert.equal(isGreetingOrCasualQuery('buka nota dinas'), false);
});

test('suggestion LLM tidak pernah mengubah sapaan menjadi usulan halaman', async () => {
  // Guard berjalan sebelum model dipanggil: hasil selalu null untuk sapaan
  // pendek, dengan atau tanpa API key terkonfigurasi.
  assert.equal(await suggestNavRouteWithLlm('halo', 'user', []), null);
  assert.equal(await suggestNavRouteWithLlm('apa kabar', 'user', []), null);
});
