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

// Resolve alias "@/..." ke src/ agar modul nav-bot bisa dimuat di Node.
const Module = require('node:module');
const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveWithAlias(request, ...args) {
  if (request.startsWith('@/')) {
    request = path.join(__dirname, '..', 'src', request.slice(2));
  }
  return originalResolveFilename.call(this, request, ...args);
};

const {
  NAV_ROUTE_REGISTRY,
  getNavRouteId,
  validateNavRouteTarget,
} = require('../src/lib/nav-bot/routing/route-registry.ts');
const { getNavRouteCandidates, isQuestionLikeQuery } = require('../src/lib/nav-bot/routing/matcher.ts');

test('routeId unik untuk seluruh registry statis', () => {
  const ids = NAV_ROUTE_REGISTRY.map(getNavRouteId);
  assert.equal(new Set(ids).size, ids.length);
});

test('validasi route statis menghormati role', () => {
  const adminRoute = NAV_ROUTE_REGISTRY.find((r) => r.allowedRoles.includes('admin') && !r.allowedRoles.includes('user'));
  assert.ok(adminRoute, 'harus ada route khusus admin sebagai fixture');
  assert.equal(validateNavRouteTarget(getNavRouteId(adminRoute), 'user'), null);
  assert.equal(validateNavRouteTarget(getNavRouteId(adminRoute), 'admin')?.path, adminRoute.path);
});

test('path bebas / routeId tidak dikenal ditolak', () => {
  assert.equal(validateNavRouteTarget('/bukan-halaman-resmi', 'admin'), null);
  assert.equal(validateNavRouteTarget('https://evil.example', 'admin'), null);
  assert.equal(validateNavRouteTarget('', 'user'), null);
});

test('route dinamis RFC dibangun hanya dari param tervalidasi', () => {
  const detail = validateNavRouteTarget('form-perubahan-it-detail', 'user', 'rfc-2026-001');
  assert.equal(detail?.path, '/form-perubahan-it/RFC-2026-001');

  const pengerjaan = validateNavRouteTarget('form-perubahan-it-pengerjaan', 'user', 'RFC-9');
  assert.equal(pengerjaan?.path, '/form-perubahan-it/pengerjaan/RFC-9');

  assert.equal(validateNavRouteTarget('form-perubahan-it-detail', 'user', '../../admin/users'), null);
  assert.equal(validateNavRouteTarget('form-perubahan-it-detail', 'user', 'a b'), null);
  assert.equal(validateNavRouteTarget('form-perubahan-it-detail', 'user'), null);
});

test('route dinamis admin ditolak untuk role user', () => {
  assert.equal(validateNavRouteTarget('admin-form-perubahan-it-detail', 'user', 'RFC-1'), null);
  assert.equal(validateNavRouteTarget('admin-form-perubahan-it-detail', 'admin', 'RFC-1')?.path, '/admin/form-perubahan-it/RFC-1');
});

test('kandidat matcher longgar tidak pernah berisi route admin untuk user', () => {
  const candidates = getNavRouteCandidates('panel admin', 'user', 10);
  for (const { route } of candidates) {
    assert.ok(route.allowedRoles.includes('user'), `route ${route.path} bocor ke user`);
  }
});

test('pertanyaan data terdeteksi sebagai question-like (tidak dinavigasikan LLM)', () => {
  assert.equal(isQuestionLikeQuery('ada berapa menu di modul smki?'), true);
  assert.equal(isQuestionLikeQuery('berapa total aset ti'), true);
  assert.equal(isQuestionLikeQuery('buka halaman nota dinas'), false);
});

test('kandidat untuk query kosong adalah array kosong', () => {
  assert.deepEqual(getNavRouteCandidates('   ', 'admin'), []);
});
