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

const {
  NAV_ROUTE_REGISTRY,
  getNavRouteId,
} = require('../src/lib/nav-bot/routing/route-registry.ts');
const {
  computeRouteTextHash,
  filterCurrentEmbeddings,
  isRouteEmbeddingCurrent,
} = require('../src/lib/nav-bot/llm/embedding-integrity.ts');

const asset = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'nav-bot', 'llm', 'route-embeddings.json'), 'utf8')
);

test('cakupan aset embeddings sama persis dengan registry', () => {
  const registryIds = NAV_ROUTE_REGISTRY.map(getNavRouteId);
  const assetIds = Object.keys(asset.vectors);
  const missing = registryIds.filter((id) => !assetIds.includes(id));
  const extra = assetIds.filter((id) => !registryIds.includes(id));
  assert.deepEqual(missing, [], `rute tanpa vektor: ${missing.join(', ')} (jalankan generator embeddings)`);
  assert.deepEqual(extra, [], `vektor yatim tanpa rute: ${extra.join(', ')}`);
  assert.equal(asset.model, 'gemini-embedding-001');
});

test('semua entri aset membawa textHash yang cocok dengan teks rute saat ini', () => {
  const byId = new Map(NAV_ROUTE_REGISTRY.map((r) => [getNavRouteId(r), r]));
  for (const [routeId, entry] of Object.entries(asset.vectors)) {
    assert.match(entry.textHash ?? '', /^[0-9a-f]{16}$/, `${routeId}: textHash harus ada (16 hex)`);
    const route = byId.get(routeId);
    assert.ok(route, `${routeId}: rute harus ada di registry`);
    assert.equal(isRouteEmbeddingCurrent(route, entry), true, `${routeId}: vektor basi — regen embeddings`);
  }
});

test('filterCurrentEmbeddings membuang entri basi dan rute yang sudah tidak ada', () => {
  const route = NAV_ROUTE_REGISTRY.find((r) => r.path === '/dashboard');
  const fresh = { routeId: getNavRouteId(route), vector: [1, 0], textHash: computeRouteTextHash('teks rute saat ini') };
  // Hash dihitung dari teks rute yang sebenarnya agar cocok.
  const { buildRouteEmbeddingText } = require('../src/lib/nav-bot/llm/embedding-integrity.ts');
  const current = { ...fresh, textHash: computeRouteTextHash(buildRouteEmbeddingText(route)) };
  const stale = { routeId: getNavRouteId(route), vector: [0, 1], textHash: computeRouteTextHash('judul lama yang sudah diganti') };
  const orphan = { routeId: '/rute-yang-sudah-dihapus', vector: [1, 1], textHash: computeRouteTextHash('apa pun') };
  const legacy = { routeId: getNavRouteId(route), vector: [1, 1] };

  const filtered = filterCurrentEmbeddings([current, stale, orphan, legacy], NAV_ROUTE_REGISTRY);
  assert.equal(filtered.length, 2, 'hanya entri current + legacy yang lolos');
  assert.equal(filtered[0].textHash, current.textHash);
  assert.equal(filtered[1].textHash, undefined, 'entri legacy tanpa hash dipertahankan');
});

test('generator --dry-run mengenali seluruh rute tanpa panggilan jaringan', () => {
  const result = spawnSync(
    process.execPath,
    [path.join(__dirname, '..', 'scripts', 'generate-navbot-embeddings.mjs'), '--dry-run'],
    { encoding: 'utf8' }
  );
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, new RegExp(`Rute terdeteksi: ${NAV_ROUTE_REGISTRY.length}`));
});
