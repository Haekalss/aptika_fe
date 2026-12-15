#!/usr/bin/env node
/**
 * Audit drift registry NavBot vs halaman FE sebenarnya.
 *
 * Membandingkan semua page.tsx di bawah src/app dengan NAV_ROUTE_REGISTRY
 * (src/lib/nav-bot/routing/routes/*.ts) dan melaporkan:
 *   - halaman statis yang layak dinavigasikan tetapi belum terdaftar
 *   - route registry yang halamannya sudah tidak ada (dead route)
 *
 * Halaman yang sengaja TIDAK diharapkan masuk registry statis:
 *   - "/" dan "/login"            (pra-auth; widget tidak tampil di sana)
 *   - route dinamis "[param]"     (detail/edit/print per item — dicapai
 *                                  dari halaman daftar; pengecualian RFC
 *                                  ditangani dynamic-matcher)
 *   - "/print", "/pratinjau", dan nama segmen *preview* (halaman cetak)
 *   - halaman "/edit" statis milik modul IKI/Layanan yang merupakan
 *     turunan dashboard-nya (daftar eksplisit di INTENTIONAL_EXCLUSIONS)
 *
 * Pakai --strict agar exit code 1 bila masih ada drift (untuk CI/nanti).
 * Pakai --json untuk output mesin.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appDir = join(root, "src", "app");
const registryDir = join(root, "src", "lib", "nav-bot", "routing", "routes");

const strict = process.argv.includes("--strict");
const asJson = process.argv.includes("--json");

/** Halaman statis yang memang tidak perlu ada di registry NavBot, beserta alasannya. */
const INTENTIONAL_EXCLUSIONS = new Map([
  ["/portal-magang", "portal peserta magang tidak masuk navigasi NavBot"],
  ["/profile", "alias bahasa Inggris /profil — tidak dipakai untuk navigasi utama"],
  ["/integrasiinteroperabilitas/edit", "form turunan dashboard Integrasi & Interoperabilitas"],
  ["/integrasiinteroperabilitas/input", "form turunan dashboard Integrasi & Interoperabilitas"],
  ["/pengelolaanaplikasi/edit", "form turunan dashboard Pengelolaan Aplikasi"],
  ["/pengelolaanaplikasi/input", "form turunan dashboard Pengelolaan Aplikasi"],
  ["/rekayasaaplikasi/edit", "form turunan dashboard Rekayasa Aplikasi"],
  ["/rekayasaaplikasi/input", "form turunan dashboard Rekayasa Aplikasi"],
  ["/sadajabar/edit", "form turunan dashboard Sada Jabar"],
  ["/sadajabar/input", "form turunan dashboard Sada Jabar"],
  ["/smartjabar/edit", "form turunan dashboard Smart Jabar"],
  ["/smartjabar/input", "form turunan dashboard Smart Jabar"],
  ["/sidebarjabar/edit", "form turunan dashboard Sidebar Jabar"],
  ["/sidebarjabar/input", "form turunan dashboard Sidebar Jabar"],
  ["/admin", "landing admin diarahkan ke /admin/dashboard lewat registry"],
]);

function listPages(dir) {
  const pages = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) pages.push(...listPages(full));
    else if (entry.name === "page.tsx" || entry.name === "page.ts") pages.push(full);
  }
  return pages;
}

function pageRoute(file) {
  const rel = relative(appDir, dirname(file)).split("\\").join("/");
  if (rel === "." || rel === "") return "/";
  // Buang route group "(group)" bila ada.
  return "/" + rel.split("/").filter((seg) => !seg.startsWith("(")).join("/");
}

function categoryOf(route) {
  if (route === "/" || route === "/login") return "preauth";
  const segments = route.split("/");
  if (segments.includes("print") || segments.includes("pratinjau") || segments.some((s) => s.includes("preview"))) {
    return "print";
  }
  if (route.includes("[")) return "dynamic";
  if (INTENTIONAL_EXCLUSIONS.has(route)) return "intentional";
  return "navigable";
}

function registryPaths() {
  const found = new Map(); // basePath -> [fullPaths]
  for (const file of readdirSync(registryDir).filter((f) => f.endsWith(".ts"))) {
    const text = readFileSync(join(registryDir, file), "utf8");
    for (const match of text.matchAll(/path:\s*"([^"]+)"/g)) {
      const full = match[1];
      const base = full.split("?")[0];
      if (!found.has(base)) found.set(base, []);
      found.get(base).push(full);
    }
  }
  return found;
}

const pages = listPages(appDir).map(pageRoute);
const registry = registryPaths();
const registeredBases = new Set(registry.keys());

const byCategory = { preauth: [], dynamic: [], print: [], intentional: [], navigable: [] };
for (const route of pages) byCategory[categoryOf(route)].push(route);

// Rute create yang memakai createId wajib menyertakan action=create —
// satu-satunya pemicu auto-open yang kini sah (Fase 2 perbaikan).
const createIdWithoutAction = [...registry.values()]
  .flat()
  .filter((full) => full.includes("createId=") && !full.includes("action=create"))
  .sort();

const missing = byCategory.navigable.filter((route) => !registeredBases.has(route)).sort();
const dead = [...registeredBases]
  .filter((base) => !pages.includes(base))
  .sort()
  .map((base) => ({ path: base, registeredAs: registry.get(base) }));

const report = {
  totalPages: pages.length,
  totalRegistryBasePaths: registeredBases.size,
  missingFromRegistry: missing,
  deadRegistryRoutes: dead,
  createIdWithoutAction,
  intentionalExclusions: byCategory.intentional
    .map((route) => ({ route, reason: INTENTIONAL_EXCLUSIONS.get(route) }))
    .sort((a, b) => a.route.localeCompare(b.route)),
  countsByCategory: Object.fromEntries(
    Object.entries(byCategory).map(([key, routes]) => [key, routes.length])
  ),
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== Audit Registry NavBot ===");
  console.log(`Halaman FE        : ${report.totalPages}`);
  console.log(`Base path registry: ${report.totalRegistryBasePaths}`);
  console.log(`Per kategori      : ${JSON.stringify(report.countsByCategory)}`);
  console.log("");
  console.log(`--- Belum terdaftar (${missing.length}) ---`);
  for (const route of missing) console.log(`  MISSING  ${route}`);
  console.log(`--- Dead route registry (${dead.length}) ---`);
  for (const item of dead) console.log(`  DEAD     ${item.path}  (terdaftar sebagai: ${item.registeredAs.join(", ")})`);
  console.log(`--- createId tanpa action=create (${createIdWithoutAction.length}) ---`);
  for (const route of createIdWithoutAction) console.log(`  CREATEID ${route}`);
  console.log(`--- Pengecualian disengaja (${report.intentionalExclusions.length}) ---`);
  for (const item of report.intentionalExclusions) console.log(`  EXCLUDED ${item.route} — ${item.reason}`);
  console.log("");
  console.log(
    missing.length === 0 && dead.length === 0 && createIdWithoutAction.length === 0
      ? "OK: tidak ada drift antara halaman FE dan registry NavBot."
      : "Ada drift — perbaiki registry (src/lib/nav-bot/routing/routes/) atau tambah pengecualian eksplisit di script ini bila disengaja."
  );
}

if (strict && (missing.length > 0 || dead.length > 0 || createIdWithoutAction.length > 0)) {
  process.exitCode = 1;
}
