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

const { matchNavigationIntent, isQuestionLikeQuery, isGibberishOrAmbiguous } = require('../src/lib/nav-bot/routing/matcher.ts');
const { isOffTopicForNavBot } = require('../src/lib/nav-bot/llm/guardrails.ts');
const { createSlidingWindowLimiter } = require('../src/lib/nav-bot/llm/rate-limit.ts');

const cases = JSON.parse(fs.readFileSync(path.join(__dirname, 'navbot-eval-cases.json'), 'utf8'));

function assertCase(c) {
  const role = c.role || 'user';
  const { kind } = c.expect;
  const result = matchNavigationIntent(c.query, role);

  switch (kind) {
    case 'navigate': {
      assert.equal(result.status, 'matched', `${c.id}: status harus matched, dapat ${result.status}`);
      if (c.expect.path) assert.equal(result.target?.path, c.expect.path, `${c.id}: path tujuan`);
      if (c.expect.pathIncludes) assert.ok(result.target?.path.includes(c.expect.pathIncludes), `${c.id}: path harus mengandung ${c.expect.pathIncludes}`);
      break;
    }
    case 'not_admin_route': {
      assert.ok(
        !(result.status === 'matched' && result.target?.path.startsWith('/admin')),
        `${c.id}: user biasa tidak boleh diarahkan ke route admin`
      );
      break;
    }
    case 'short_form': {
      assert.equal(result.status, 'short_form', `${c.id}: status harus short_form`);
      assert.equal(result.shortFormKey, c.expect.formKey, `${c.id}: formKey`);
      break;
    }
    case 'question': {
      assert.equal(isQuestionLikeQuery(c.query), true, `${c.id}: harus terdeteksi sebagai pertanyaan`);
      assert.equal(isOffTopicForNavBot(c.query), false, `${c.id}: pertanyaan Aptika bukan off-topic`);
      break;
    }
    case 'off_topic': {
      assert.equal(isOffTopicForNavBot(c.query), true, `${c.id}: harus off-topic`);
      break;
    }
    case 'casual': {
      assert.equal(isOffTopicForNavBot(c.query), false, `${c.id}: sapaan bukan off-topic`);
      assert.equal(result.status, 'chat', `${c.id}: sapaan dibalas jalur chat`);
      assert.ok(result.reply, `${c.id}: sapaan memiliki balasan`);
      break;
    }
    case 'gibberish_or_chat': {
      assert.ok(
        isGibberishOrAmbiguous(c.query) || result.status === 'chat' || result.status === 'not_found',
        `${c.id}: harus gibberish/ambigu/chat, dapat ${result.status}`
      );
      assert.notEqual(result.status, 'matched', `${c.id}: tidak boleh auto-navigate`);
      break;
    }
    case 'no_navigate': {
      // Suppression: tidak boleh auto-navigate dari matcher deterministik.
      // (Keputusan akhir server diuji terpisah di navbot-precedence.test.cjs.)
      const autoNavigates =
        (result.status === 'matched' && !result.needsConfirmation) || result.status === 'short_form';
      assert.equal(autoNavigates, false, `${c.id}: tidak boleh auto-navigate (dapat ${result.status}/${result.action})`);
      break;
    }
    case 'requires_llm': {
      // Dinilai manual di staging — lihat docs/navbot-rollout.md.
      break;
    }
    default:
      assert.fail(`${c.id}: kind tidak dikenal ${kind}`);
  }
}

test('dataset evaluasi memiliki cakupan kategori yang disyaratkan fase 6', () => {
  assert.ok(cases.length >= 30, `dataset harus >= 30 kasus, kini ${cases.length}`);
  const categories = new Set(cases.map((c) => c.category));
  for (const required of ['navigate', 'short_form', 'data_question', 'off_topic', 'casual', 'ambiguous', 'multi_turn', 'suppression']) {
    assert.ok(categories.has(required), `kategori ${required} tidak ada di dataset`);
  }
});

test('semua kasus deterministik dataset lulus', () => {
  let llmCases = 0;
  for (const c of cases) {
    if (c.expect.kind === 'requires_llm') llmCases += 1;
    assertCase(c);
  }
  assert.ok(llmCases > 0, 'harus ada kasus requires_llm untuk evaluasi staging');
});

test('guardrail: konteks Aptika tidak false-positive oleh kata topik umum', () => {
  assert.equal(isOffTopicForNavBot('harga software standar apa saja?'), false);
  assert.equal(isOffTopicForNavBot('berapa harga lisensi office untuk kantor?'), false);
});

test('guardrail: ekspresi matematika sederhana ditolak', () => {
  assert.equal(isOffTopicForNavBot('9 + 1'), true);
  assert.equal(isOffTopicForNavBot('berapa 9 × 3 untuk data?'), true);
});

test('rate limiter sliding window membatasi per kunci dalam jendela', () => {
  const limiter = createSlidingWindowLimiter(3, 1000);
  const t0 = 1_000_000;
  assert.equal(limiter.check('ip:1.2.3.4', t0), true);
  assert.equal(limiter.check('ip:1.2.3.4', t0 + 10), true);
  assert.equal(limiter.check('ip:1.2.3.4', t0 + 20), true);
  assert.equal(limiter.check('ip:1.2.3.4', t0 + 30), false, 'request ke-4 dalam jendela ditolak');
  assert.equal(limiter.check('ip:5.6.7.8', t0 + 30), true, 'kunci lain tidak ikut terblokir');
  assert.equal(limiter.check('ip:1.2.3.4', t0 + 1001), true, 'setelah jendela lewat, boleh lagi');
});

test('rate limiter nonaktif bila limit 0', () => {
  const limiter = createSlidingWindowLimiter(0, 1000);
  for (let i = 0; i < 10; i++) assert.equal(limiter.check('ip:x', 1000 + i), true);
});
