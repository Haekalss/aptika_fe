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

const { toLlmNavSuggestion } = require('../src/lib/nav-bot/llm/llm-suggest.ts');
const {
  buildRouteEmbeddingText,
  blendSemanticCandidates,
  cosineSimilarity,
  decodeInt8Vector,
  SEMANTIC_MIN_SIMILARITY,
} = require('../src/lib/nav-bot/llm/semantic-candidates.ts');
const {
  isSemanticMatchingEnabled,
  isStructuredSuggestionEnabled,
} = require('../src/lib/nav-bot/llm/llm-model.ts');
const { validateNavRouteTarget } = require('../src/lib/nav-bot/routing/route-registry.ts');

function routeFixture(path) {
  return validateNavRouteTarget(path, 'user');
}

test('structured suggestion: route valid dengan confidence tinggi auto-navigate', () => {
  const suggestion = toLlmNavSuggestion({ routeId: '/administrasisurat/nota-dinas', confidence: 0.95 }, 'user');
  assert.equal(suggestion?.target.path, '/administrasisurat/nota-dinas');
  assert.equal(suggestion?.confidence, 0.95);
  assert.equal(suggestion?.needsConfirmation, false);
});

test('structured suggestion: confidence rendah membutuhkan konfirmasi', () => {
  const suggestion = toLlmNavSuggestion({ routeId: '/dashboard', confidence: 0.4 }, 'user');
  assert.equal(suggestion?.needsConfirmation, true);
});

test('structured suggestion: routeId null/kosong/asing ditolak', () => {
  assert.equal(toLlmNavSuggestion({ routeId: null, confidence: 0.9 }, 'user'), null);
  assert.equal(toLlmNavSuggestion({ routeId: '', confidence: 0.9 }, 'user'), null);
  assert.equal(toLlmNavSuggestion({ routeId: '/bukan-halaman-resmi', confidence: 0.9 }, 'user'), null);
  assert.equal(toLlmNavSuggestion(null, 'user'), null);
});

test('structured suggestion: route admin ditolak untuk user, lolos untuk admin', () => {
  assert.equal(toLlmNavSuggestion({ routeId: '/admin/dashboard', confidence: 0.99 }, 'user'), null);
  const adminSuggestion = toLlmNavSuggestion({ routeId: '/admin/dashboard', confidence: 0.99 }, 'admin');
  assert.equal(adminSuggestion?.target.path, '/admin/dashboard');
});

test('structured suggestion: confidence di-clamp ke 0-1', () => {
  assert.equal(toLlmNavSuggestion({ routeId: '/dashboard', confidence: 1.7 }, 'user')?.confidence, 1);
  assert.equal(toLlmNavSuggestion({ routeId: '/dashboard', confidence: -0.5 }, 'user')?.confidence, 0);
  assert.equal(toLlmNavSuggestion({ routeId: '/dashboard', confidence: 'tinggi' }, 'user')?.confidence, 0);
});

test('cosineSimilarity: identik=1, ortogonal=0, dimensi beda=0', () => {
  assert.ok(Math.abs(cosineSimilarity([1, 2, 3], [1, 2, 3]) - 1) < 1e-9);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([1, 2], [1, 2, 3]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
});

test('blendSemanticCandidates: union per routeId dengan skor maksimum', () => {
  const routeA = routeFixture('/dashboard');
  const routeB = routeFixture('/administrasisurat/nota-dinas');
  const blended = blendSemanticCandidates(
    [{ route: routeA, score: 0.5 }],
    [
      { route: routeA, similarity: 0.9 },
      { route: routeB, similarity: 0.55 },
    ],
    10
  );
  assert.equal(blended.length, 2);
  assert.equal(blended[0].route.path, '/dashboard');
  assert.equal(blended[0].score, 0.9, 'skor keyword dan semantik digabung via max per routeId');
  assert.equal(blended[1].route.path, '/administrasisurat/nota-dinas');
});

test('blendSemanticCandidates menghormati limit dan ambang minimum terdefinisi', () => {
  assert.ok(SEMANTIC_MIN_SIMILARITY > 0 && SEMANTIC_MIN_SIMILARITY < 1);
  const routeA = routeFixture('/dashboard');
  const blended = blendSemanticCandidates([], [{ route: routeA, similarity: 0.99 }], 0);
  assert.equal(blended.length, 0);
});

test('teks embedding rute memuat judul, kategori, dan kata kunci', () => {
  const route = routeFixture('/administrasisurat/nota-dinas');
  const text = buildRouteEmbeddingText(route);
  assert.match(text, /Nota Dinas/);
  assert.match(text, /Kata kunci:/);
});

test('decodeInt8Vector membalik kuantisasi bias-128 dari generator', () => {
  const data = Buffer.from([128, 255, 0]).toString('base64');
  const decoded = decodeInt8Vector({ scale: 0.01, data });
  assert.ok(Math.abs(decoded[0]) < 1e-9);
  assert.ok(Math.abs(decoded[1] - 1.27) < 1e-9);
  assert.ok(Math.abs(decoded[2] + 1.28) < 1e-9);
});

test('flag fase 7 default aktif dan bisa dimatikan via env', () => {
  const prevStructured = process.env.NAVBOT_STRUCTURED_SUGGESTION;
  const prevSemantic = process.env.NAVBOT_SEMANTIC_MATCHING;
  try {
    delete process.env.NAVBOT_STRUCTURED_SUGGESTION;
    delete process.env.NAVBOT_SEMANTIC_MATCHING;
    assert.equal(isStructuredSuggestionEnabled(), true);
    assert.equal(isSemanticMatchingEnabled(), true);

    process.env.NAVBOT_STRUCTURED_SUGGESTION = 'false';
    process.env.NAVBOT_SEMANTIC_MATCHING = 'false';
    assert.equal(isStructuredSuggestionEnabled(), false);
    assert.equal(isSemanticMatchingEnabled(), false);
  } finally {
    if (prevStructured === undefined) delete process.env.NAVBOT_STRUCTURED_SUGGESTION;
    else process.env.NAVBOT_STRUCTURED_SUGGESTION = prevStructured;
    if (prevSemantic === undefined) delete process.env.NAVBOT_SEMANTIC_MATCHING;
    else process.env.NAVBOT_SEMANTIC_MATCHING = prevSemantic;
  }
});
