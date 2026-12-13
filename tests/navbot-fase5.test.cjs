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

const {
  canEscalateToSuggestion,
  isQuestionLikeQuery,
  matchNavigationIntent,
} = require('../src/lib/nav-bot/routing/matcher.ts');
const { createSendGuard } = require('../src/components/nav-bot/utils/nav-bot-utils.ts');
const {
  SHORT_FORM_HANDLERS,
  getShortFormErrorMessage,
} = require('../src/lib/nav-bot/forms/form-handlers.ts');

test('intent tambah daftar penyedia membuka mini form daftar-penyedia', () => {
  const result = matchNavigationIntent('tambah daftar penyedia', 'user');
  assert.equal(result.status, 'short_form');
  assert.equal(result.shortFormKey, 'daftar-penyedia');
  assert.equal(result.action, 'open_form');
});

test('intent tambah software standar membuka mini form software-standar', () => {
  const result = matchNavigationIntent('tambah software standar', 'user');
  assert.equal(result.status, 'short_form');
  assert.equal(result.shortFormKey, 'software-standar');
  assert.equal(result.action, 'open_form');
});

test('tanpa kata tambah, halaman daftar tetap dinavigasikan (bukan mini form)', () => {
  const result = matchNavigationIntent('daftar penyedia', 'user');
  assert.notEqual(result.status, 'short_form');
});

test('konfigurasi form baru memiliki field wajib dan redirect yang benar', () => {
  const penyedia = SHORT_FORM_HANDLERS['daftar-penyedia'];
  assert.ok(penyedia);
  assert.equal(penyedia.redirectPath, '/smki/daftar-penyedia');
  assert.ok(penyedia.fields.filter((f) => f.required).length >= 4);

  const software = SHORT_FORM_HANDLERS['software-standar'];
  assert.ok(software);
  assert.equal(software.redirectPath, '/smki/software-standar');
  assert.ok(software.fields.some((f) => f.name === 'kategori' && f.type === 'select'));
  assert.equal(typeof software.loadOptions, 'function');
});

test('submit form baru menolak field wajib kosong sebelum memanggil API', async () => {
  await assert.rejects(SHORT_FORM_HANDLERS['daftar-penyedia'].submit({}), /wajib diisi/);
  await assert.rejects(SHORT_FORM_HANDLERS['software-standar'].submit({}), /wajib diisi/);
});

test('pemetaan error API: pesan field 422 ditampilkan, bukan teks generik axios', () => {
  const axiosLike = {
    message: 'Request failed with status code 422',
    response: {
      data: {
        message: 'The given data was invalid.',
        errors: { nama_perusahaan: ['Nama perusahaan wajib diisi.'] },
      },
    },
  };
  assert.equal(getShortFormErrorMessage(axiosLike), 'Nama perusahaan wajib diisi.');

  assert.equal(
    getShortFormErrorMessage({ response: { data: { message: 'Tipe software wajib dipilih.' } } }),
    'Tipe software wajib dipilih.'
  );

  assert.match(getShortFormErrorMessage(new Error('Request failed with status code 500')), /Gagal menyimpan/);
  assert.equal(getShortFormErrorMessage(new Error('Koneksi putus')), 'Koneksi putus');
});

// ─── Fase 5 perbaikan: satu classifier pertanyaan + send guard ─────

test('classifier pertanyaan terpadu mengenali tanya/bertanya dan kata data', () => {
  assert.equal(isQuestionLikeQuery('aku hanya bertanya soal aset'), true);
  assert.equal(isQuestionLikeQuery('saya mau tanya menu smki'), true);
  assert.equal(isQuestionLikeQuery('tampilkan data aset ti'), true);
  assert.equal(isQuestionLikeQuery('rekap tugas saya'), true);
  assert.equal(isQuestionLikeQuery('buka halaman nota dinas'), false);
});

test('matcher dan gerbang eskalasi memakai classifier yang sama untuk kata tanya', () => {
  const result = matchNavigationIntent('aku hanya bertanya soal aset', 'user');
  assert.equal(result.status, 'chat');
  assert.equal(canEscalateToSuggestion(result, 'aku hanya bertanya soal aset'), false);
  assert.equal(canEscalateToSuggestion({}, 'tampilkan data aset ti'), false);
});

test('createSendGuard: akuisisi kedua ditolak sampai release', () => {
  const guard = createSendGuard();
  assert.equal(guard.isBusy(), false);
  assert.equal(guard.tryAcquire(), true);
  assert.equal(guard.isBusy(), true);
  assert.equal(guard.tryAcquire(), false, 'pengiriman kedua harus diabaikan saat sibuk');
  guard.release();
  assert.equal(guard.isBusy(), false);
  assert.equal(tryAcquireAgain(guard), true);
});

function tryAcquireAgain(guard) {
  return guard.tryAcquire();
}

test('widget mengunci input selama mengirim dan reset sesi membersihkan state form', () => {
  const widget = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'components', 'nav-bot', 'NavBotWidget.tsx'), 'utf8');
  const sendHook = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'components', 'nav-bot', 'hooks', 'useNavBotSendQuery.ts'), 'utf8');
  const miniFormHook = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'components', 'nav-bot', 'hooks', 'useNavBotMiniForm.ts'), 'utf8');

  assert.match(sendHook, /tryAcquire\(\)/);
  assert.match(sendHook, /await requestChatStream\(/);
  assert.match(widget, /disabled=\{isSending\}/);
  assert.match(miniFormHook, /const resetFormState =/);
  assert.match(widget, /resetFormRef\.current = resetFormState/);
  assert.match(widget, /resetFormRef\.current\?\.\(\)/);
});
