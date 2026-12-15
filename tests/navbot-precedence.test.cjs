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

// Deterministik: tanpa API key, jalur LLM/stream tidak bisa dipanggil —
// routing yang diuji di sini murni keputusan matcher + route handler.
delete process.env.NAVBOT_KEY;
process.env.NEXT_PUBLIC_API_URL = 'http://be.test/api';

// Stub BE /nav-bot/me (Fase 1): token fixture -> identitas user/admin.
const TOKEN_USERS = {
  'Bearer user-token': { id: 1, name: 'User Uji', role: 'user', bidang_id: 3 },
  'Bearer admin-token': { id: 2, name: 'Admin Uji', role: 'admin', bidang_id: 3 },
};
globalThis.fetch = async (url, options) => {
  if (String(url).includes('/nav-bot/me')) {
    const user = TOKEN_USERS[options?.headers?.Authorization];
    return user
      ? new Response(JSON.stringify(user), { status: 200, headers: { 'Content-Type': 'application/json' } })
      : new Response(JSON.stringify({ message: 'Unauthenticated' }), { status: 401 });
  }
  return new Response(JSON.stringify({}), { status: 404 });
};

const { matchNavigationIntent, isQuestionLikeQuery } = require('../src/lib/nav-bot/routing/matcher.ts');
const { isOffTopicForNavBot } = require('../src/lib/nav-bot/llm/guardrails.ts');
const { getBackendApiUrl } = require('../src/lib/nav-bot/llm/llm-model.ts');
const { requestChatStream } = require('../src/components/nav-bot/utils/nav-bot-stream.ts');
const routeModule = require('../src/app/api/nav-bot/route.ts');
const evalCases = JSON.parse(fs.readFileSync(path.join(__dirname, 'navbot-eval-cases.json'), 'utf8'));

async function postChat(query, role = 'user', token = 'Bearer user-token') {
  const headers = new Headers();
  if (token) headers.set('Authorization', token);
  const req = {
    headers,
    json: async () => ({ query, role, messages: [] }),
  };
  const res = await routeModule.POST(req);
  return { status: res.status, body: await res.json() };
}

function assertNoAutoNavigate(body, label) {
  assert.notEqual(body.action, 'navigate', `${label}: tidak boleh action=navigate`);
  assert.notEqual(body.action, 'open_form', `${label}: tidak boleh action=open_form`);
  if (body.status === 'matched') {
    assert.equal(body.needsConfirmation, true, `${label}: status matched hanya boleh sebagai saran berkonfirmasi`);
  }
}

// ─── 1. Klasifikasi matcher per cabang precedence ──────────────────

test('smalltalk: semua cabang balasan terminal', () => {
  const cases = [
    ['halo', /Halo!/],
    ['hai', /Halo!/],
    ['apa kabar?', /Kabar baik/],
    ['siapa kamu?', /Asisten Navigasi/],
    ['terima kasih', /Sama-sama/],
    ['bantuan', /Cukup ketik/],
    ['oke', /Siap!/],
  ];
  for (const [query, pattern] of cases) {
    const result = matchNavigationIntent(query, 'user');
    assert.equal(result.status, 'chat', `${query}: chat`);
    assert.equal(result.terminalReply, true, `${query}: terminalReply`);
    assert.match(result.reply, pattern, `${query}: balasan sesuai cabang`);
  }
});

test('sapaan + tujuan nyata bukan terminal dan tetap matched', () => {
  const result = matchNavigationIntent('halo buka nota dinas', 'user');
  assert.equal(result.status, 'matched');
  assert.equal(result.target?.path, '/administrasisurat/nota-dinas');
  assert.notStrictEqual(result.terminalReply, true);
});

test('pertanyaan data: chat tanpa terminal (dijawab jalur chat, bukan navigasi)', () => {
  const result = matchNavigationIntent('berapa total aset ti?', 'user');
  assert.equal(result.status, 'chat');
  assert.notStrictEqual(result.terminalReply, true);
  assert.equal(isQuestionLikeQuery('berapa total aset ti?'), true);
});

test('gibberish dan ambigu: chat tanpa terminal, tanpa target', () => {
  for (const query of ['tes', 'asdfgh', 'zzzz qqqq']) {
    const result = matchNavigationIntent(query, 'user');
    assert.equal(result.status, 'chat', `${query}: chat`);
    assert.equal(result.target, undefined, `${query}: tanpa target`);
  }
  const ambiguous = matchNavigationIntent('ke halaman itu', 'user');
  assert.equal(ambiguous.status, 'chat');
  assert.equal(ambiguous.target, undefined);
});

// ─── 2. Contract test route handler (keputusan akhir server) ───────

test('route: "halo" dibalas sapaan terminal, bukan navigasi (regresi insiden)', async () => {
  const { body } = await postChat('halo');
  assert.equal(body.status, 'chat');
  assert.equal(body.terminalReply, true);
  assert.match(body.reply, /Halo!/);
  assertNoAutoNavigate(body, 'halo');
});

test('route: varian sapaan tidak pernah menjadi navigasi', async () => {
  for (const query of ['hai', 'apa kabar?', 'terima kasih', 'oke', 'bantuan']) {
    const { body } = await postChat(query);
    assert.equal(body.status, 'chat', `${query}: chat`);
    assert.equal(body.terminalReply, true, `${query}: terminal`);
    assertNoAutoNavigate(body, query);
  }
});

test('route: gibberish dibalas klarifikasi, bukan navigasi', async () => {
  const { body } = await postChat('asdfgh');
  assert.equal(body.status, 'chat');
  assert.match(body.reply, /Ketik nama menu/);
  assertNoAutoNavigate(body, 'gibberish');
});

test('route: off-topic ditolak tanpa navigasi', async () => {
  assert.equal(isOffTopicForNavBot('cuaca bandung hari ini'), true);
  const { body } = await postChat('cuaca bandung hari ini');
  assert.equal(body.status, 'chat');
  assert.match(body.reply, /hanya melayani/);
  assertNoAutoNavigate(body, 'off-topic');
});

test('route: pertanyaan data tidak dinavigasikan', async () => {
  const { body } = await postChat('berapa total aset ti?');
  assert.equal(body.status, 'chat');
  assertNoAutoNavigate(body, 'pertanyaan data');
});

test('route: tujuan nyata tetap matched (precedence tidak memblokir navigasi sah)', async () => {
  const { body } = await postChat('halo buka nota dinas');
  assert.equal(body.status, 'matched');
  assert.equal(body.target?.path, '/administrasisurat/nota-dinas');
  assert.notStrictEqual(body.terminalReply, true);
});

// ─── 2b. Autentikasi route handler (Fase 1) ────────────────────────

test('route: tanpa token ditolak 401 sebelum keputusan navigasi apa pun', async () => {
  const { status, body } = await postChat('buka nota dinas', 'user', null);
  assert.equal(status, 401);
  assert.equal(body.reason, undefined);
  assert.equal(body.target, undefined);
  assertNoAutoNavigate(body, 'unauthenticated');
});

test('route: token tidak valid ditolak 401', async () => {
  const { status, body } = await postChat('buka nota dinas', 'user', 'Bearer token-palsu');
  assert.equal(status, 401);
  assertNoAutoNavigate(body, 'token invalid');
});

test('route: body role admin diabaikan untuk token user (anti-spoofing)', async () => {
  const { status, body } = await postChat('panel admin', 'admin', 'Bearer user-token');
  assert.equal(status, 200);
  assert.notEqual(body.target?.path, '/admin/dashboard', 'token user tidak boleh menerima route admin');
});

test('route: token admin tetap mendapat route admin', async () => {
  const { status, body } = await postChat('panel admin', 'user', 'Bearer admin-token');
  assert.equal(status, 200);
  assert.equal(body.target?.path, '/admin/dashboard');
});

test('server backend URL: fallback production saat env kosong (regresi 401 massal)', () => {
  const prevMain = process.env.NEXT_PUBLIC_API_URL;
  const prevLocal = process.env.NEXT_PUBLIC_API_URL_LOCAL;
  try {
    delete process.env.NEXT_PUBLIC_API_URL;
    delete process.env.NEXT_PUBLIC_API_URL_LOCAL;
    assert.equal(getBackendApiUrl(), 'https://aptikabe-production.up.railway.app/api');

    process.env.NEXT_PUBLIC_API_URL_LOCAL = 'http://localhost:8000';
    assert.equal(getBackendApiUrl(), 'http://localhost:8000/api', 'LOCAL dipakai + /api ditambahkan');

    process.env.NEXT_PUBLIC_API_URL = 'http://be.test/api/';
    assert.equal(getBackendApiUrl(), 'http://be.test/api', 'env utama menang dan trailing slash dibuang');
  } finally {
    if (prevMain === undefined) delete process.env.NEXT_PUBLIC_API_URL;
    else process.env.NEXT_PUBLIC_API_URL = prevMain;
    if (prevLocal === undefined) delete process.env.NEXT_PUBLIC_API_URL_LOCAL;
    else process.env.NEXT_PUBLIC_API_URL_LOCAL = prevLocal;
  }
});

test('stream client: respons 401 dari server ditampilkan pesannya, bukan fallback generik', async () => {
  const originalFetch = globalThis.fetch;
  let jsonReply = null;
  let streamStarted = false;
  globalThis.fetch = async () => new Response(
    JSON.stringify({ status: 'chat', action: 'chat', reply: 'Sesi Anda berakhir. Silakan login kembali.' }),
    { status: 401, headers: { 'Content-Type': 'application/json' } }
  );
  try {
    await requestChatStream(
      'apa itu smki?', 'user', 'TEKS FALLBACK GENERIK',
      (text) => { jsonReply = text; },
      () => { streamStarted = true; return 'x'; },
      () => {}
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(jsonReply, 'Sesi Anda berakhir. Silakan login kembali.');
  assert.equal(streamStarted, false);
});

// ─── 3. Golden suppression dataset lewat route handler ─────────────

test('seluruh kasus suppression dataset tidak pernah auto-navigate di server', async () => {
  const suppressionCases = evalCases.filter((c) => c.category === 'suppression');
  assert.ok(suppressionCases.length >= 5, 'dataset suppression harus terisi');
  for (const c of suppressionCases) {
    const { body } = await postChat(c.query, c.role || 'user');
    assertNoAutoNavigate(body, c.id);
  }
});
