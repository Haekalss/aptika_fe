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

const SRC = path.join(__dirname, '..', 'src');
const { canEscalateToSuggestion } = require('../src/lib/nav-bot/routing/matcher.ts');
const {
  evaluateNavigationAlert,
  getNavBotDecisionMetrics,
  recordNavDecision,
  resetNavBotDecisionMetrics,
} = require('../src/lib/nav-bot/llm/decision-alerts.ts');

function readSrc(...parts) {
  return fs.readFileSync(path.join(SRC, ...parts), 'utf8');
}

function listSourceFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listSourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

// ─── WS3: gerbang tunggal eskalasi ─────────────────────────────────

test('canEscalateToSuggestion menolak semua kategori suppression', () => {
  assert.equal(canEscalateToSuggestion({ terminalReply: true }, 'halo'), false);
  assert.equal(canEscalateToSuggestion({}, 'halo'), false, 'sapaan murni tidak boleh eskalasi');
  assert.equal(canEscalateToSuggestion({}, 'asdfgh'), false, 'gibberish tidak boleh eskalasi');
  assert.equal(canEscalateToSuggestion({}, 'cuaca bandung hari ini'), false, 'off-topic tidak boleh eskalasi');
  assert.equal(canEscalateToSuggestion({}, 'berapa total aset ti?'), false, 'pertanyaan data tidak boleh eskalasi');
});

test('canEscalateToSuggestion mengizinkan intent navigasi biasa', () => {
  assert.equal(canEscalateToSuggestion({}, 'buka halaman nota dinas'), true);
  assert.equal(canEscalateToSuggestion({}, 'halo buka nota dinas'), true, 'sapaan + tujuan tetap boleh');
});

test('WS3 arsitektur: route memeriksa terminalReply sebelum suggestion', () => {
  const routeSource = readSrc('app', 'api', 'nav-bot', 'route.ts');
  const terminalIdx = routeSource.indexOf('result.terminalReply');
  const gateIdx = routeSource.indexOf('canEscalateToSuggestion(result, query)');
  const suggestIdx = routeSource.indexOf('suggestNavRouteWithLlm(query, role, history)');
  assert.ok(terminalIdx > -1 && gateIdx > -1 && suggestIdx > -1, 'pola gerbang ditemukan di route.ts');
  assert.ok(terminalIdx < suggestIdx, 'pemeriksaan terminal harus sebelum suggestion');
  assert.ok(gateIdx < suggestIdx, 'gerbang tunggal harus sebelum suggestion');
});

test('WS3 arsitektur: widget menjawab terminal sebelum memanggil requestChatStream', () => {
  const hookSource = readSrc('components', 'nav-bot', 'hooks', 'useNavBotSendQuery.ts');
  const terminalIdx = hookSource.indexOf('result.terminalReply');
  const streamIdx = hookSource.indexOf('await requestChatStream(');
  assert.ok(terminalIdx > -1 && streamIdx > -1);
  assert.ok(terminalIdx < streamIdx, 'cabang terminal harus mendahului panggilan server');
});

test('WS3 arsitektur: suggestNavRouteWithLlm hanya dipanggil dari route handler', () => {
  const callers = listSourceFiles(SRC)
    .filter((file) => fs.readFileSync(file, 'utf8').includes('suggestNavRouteWithLlm('))
    .map((file) => path.relative(SRC, file).split(path.sep).join('/'))
    .sort();
  assert.deepEqual(callers, [
    'app/api/nav-bot/route.ts',
    'lib/nav-bot/llm/llm-suggest.ts',
  ]);
});

// ─── Fase 2 perbaikan: tidak ada klik DOM arbitrer dari URL ────────

test('widget tidak lagi mengklik elemen dari parameter createId', () => {
  const widgetSource = readSrc('components', 'nav-bot', 'NavBotWidget.tsx');
  assert.ok(!widgetSource.includes('createId'), 'NavBotWidget tidak boleh membaca createId dari URL');
  assert.ok(!widgetSource.includes('getElementById'), 'NavBotWidget tidak boleh mengklik elemen arbitrer');
});

test('hook useAutoOpenCreateModal hanya membuka modal lewat action=create', () => {
  const hookSource = readSrc('hooks', 'useAutoOpenCreateModal.ts');
  assert.ok(!hookSource.includes('getElementById'), 'hook tidak boleh mengklik elemen dari URL');
  assert.match(hookSource, /action === "create"/);
});

test('seluruh rute registry dengan createId menyertakan action=create', () => {
  const routesDir = path.join(SRC, 'lib', 'nav-bot', 'routing', 'routes');
  const createPaths = [];
  for (const file of fs.readdirSync(routesDir).filter((f) => f.endsWith('.ts'))) {
    const text = fs.readFileSync(path.join(routesDir, file), 'utf8');
    for (const match of text.matchAll(/path:\s*"([^"]+)"/g)) {
      if (match[1].includes('createId=')) createPaths.push(match[1]);
    }
  }
  assert.ok(createPaths.length > 0, 'harus ada rute createId di registry');
  for (const routePath of createPaths) {
    assert.match(routePath, /action=create/, `${routePath} wajib menyertakan action=create`);
  }
});

// ─── WS4: deteksi alert + metrik keputusan ─────────────────────────

test('alert: navigasi otomatis dari sapaan terdeteksi', () => {
  assert.equal(
    evaluateNavigationAlert({ action: 'navigate', source: 'llm' }, 'halo'),
    'LLM_NAVIGATE_FROM_SUPPRESSED_QUERY'
  );
  assert.equal(
    evaluateNavigationAlert({ action: 'navigate', reason: 'terminal_reply' }, 'halo'),
    'NAVIGATE_FROM_TERMINAL_REPLY'
  );
  assert.equal(
    evaluateNavigationAlert({ status: 'matched', needsConfirmation: false }, 'cuaca bandung'),
    'NAVIGATE_FROM_SUPPRESSED_QUERY'
  );
});

test('alert: navigasi sah dan saran berkonfirmasi tidak memicu alert', () => {
  assert.equal(evaluateNavigationAlert({ action: 'navigate', source: 'llm' }, 'buka halaman nota dinas'), null);
  assert.equal(evaluateNavigationAlert({ action: 'navigate' }, 'halo buka nota dinas'), null);
  assert.equal(
    evaluateNavigationAlert({ action: 'suggest', source: 'llm', needsConfirmation: true }, 'halo'),
    null,
    'saran berkonfirmasi bukan auto-navigate'
  );
  assert.equal(evaluateNavigationAlert({ status: 'chat', action: 'chat', reason: 'terminal_reply' }, 'halo'), null);
});

test('metrics: recordNavDecision menghitung total, action, reason, dan alert', () => {
  resetNavBotDecisionMetrics();
  recordNavDecision({ status: 'chat', action: 'chat', reason: 'terminal_reply' }, 'halo');
  recordNavDecision({ action: 'navigate', source: 'llm' }, 'halo');
  recordNavDecision({ action: 'navigate', source: 'llm' }, 'buka halaman nota dinas');

  const metrics = getNavBotDecisionMetrics();
  assert.equal(metrics.total, 3);
  assert.equal(metrics.byAction.chat, 1);
  assert.equal(metrics.byAction.navigate, 2);
  assert.equal(metrics.byReason.terminal_reply, 1);
  assert.equal(metrics.alerts, 1);
  assert.equal(metrics.byAlert.LLM_NAVIGATE_FROM_SUPPRESSED_QUERY, 1);

  resetNavBotDecisionMetrics();
  assert.equal(getNavBotDecisionMetrics().total, 0);
});
