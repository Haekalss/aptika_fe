#!/usr/bin/env node
/**
 * Precompute embedding rute NavBot (Fase 7B) ke aset JSON int8.
 *
 * Kenapa precompute: membangun embedding 112 rute sekaligus melampaui
 * kuota free tier Gemini (100 embed content/menit). Script ini memanggil
 * embedMany per chunk kecil dengan jeda, lalu menyimpan vektor
 * terkuantisasi int8 (base64) ke:
 *   src/lib/nav-bot/llm/route-embeddings.json
 *
 * Runtime kemudian hanya meng-embed query pengguna (1 konten/request).
 * Jalankan ulang setiap registry rute berubah:
 *   node scripts/generate-navbot-embeddings.mjs [--dry-run]
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const routesDir = join(root, "src", "lib", "nav-bot", "routing", "routes");
const ROUTE_FILE_ORDER = [
  "general-routes-1.ts",
  "general-routes-2.ts",
  "smki-routes-1.ts",
  "smki-routes-2.ts",
  "smki-create-routes-1.ts",
  "smki-create-routes-2.ts",
];
const EMBEDDING_MODEL = process.env.NAVBOT_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";
const DIMENSIONS = 768;
const CHUNK_SIZE = 25;
const CHUNK_DELAY_MS = 20000;

function readEnvKey() {
  if (process.env.NAVBOT_KEY?.trim()) return process.env.NAVBOT_KEY.trim();
  for (const name of [".env.local", ".env"]) {
    try {
      const text = readFileSync(join(root, name), "utf8");
      const match = text.match(/^NAVBOT_KEY=(.+)$/m);
      if (match) return match[1].trim();
    } catch { /* lanjut ke file berikutnya */ }
  }
  return null;
}

function extractRoutes() {
  const routes = [];
  for (const fileName of ROUTE_FILE_ORDER) {
    const text = readFileSync(join(routesDir, fileName), "utf8");
    const paths = [...text.matchAll(/path:\s*"([^"]+)"/g)].map((m) => m[1]);
    const titles = [...text.matchAll(/title:\s*"([^"]*)"/g)].map((m) => m[1]);
    const descriptions = [...text.matchAll(/description:\s*"([^"]*)"/g)].map((m) => m[1]);
    const categories = [...text.matchAll(/category:\s*"([^"]*)"/g)].map((m) => m[1]);
    const keywords = [...text.matchAll(/keywords:\s*\[([^\]]*)\]/g)].map((m) =>
      [...m[1].matchAll(/"([^"]*)"/g)].map((k) => k[1])
    );
    const counts = [paths.length, titles.length, descriptions.length, categories.length, keywords.length];
    if (!counts.every((c) => c === paths.length)) {
      throw new Error(
        `${fileName}: jumlah field tidak selaras (path=${paths.length}, title=${titles.length}, ` +
        `description=${descriptions.length}, category=${categories.length}, keywords=${keywords.length}). ` +
        `Periksa format objek rute — generator menolak menebak pemetaan.`
      );
    }
    const count = paths.length;
    for (let i = 0; i < count; i++) {
      routes.push({
        routeId: paths[i],
        text: `${titles[i]}. ${categories[i]}. ${descriptions[i]}. Kata kunci: ${keywords[i].join(", ")}`,
      });
    }
  }
  return routes;
}

function computeTextHash(text) {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

function quantizeInt8(vector) {
  let maxAbs = 0;
  for (const value of vector) maxAbs = Math.max(maxAbs, Math.abs(value));
  const scale = maxAbs === 0 ? 1 : maxAbs / 127;
  const bytes = Buffer.alloc(vector.length);
  vector.forEach((value, index) => {
    bytes[index] = Math.round(value / scale) + 128; // simpan unsigned 0..255 (bias int8)
  });
  return { scale: Number(scale.toFixed(8)), data: bytes.toString("base64") };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const routes = extractRoutes();
  console.log(`Rute terdeteksi: ${routes.length}`);
  if (process.argv.includes("--dry-run")) {
    console.log("Dry run — contoh teks:", routes[0]?.text);
    return;
  }

  const apiKey = readEnvKey();
  if (!apiKey) {
    console.error("NAVBOT_KEY tidak ditemukan di env/.env/.env.local");
    process.exit(1);
  }

  const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
  const { embedMany } = await import("ai");
  const google = createGoogleGenerativeAI({ apiKey });
  const model = google.embeddingModel(EMBEDDING_MODEL);

  const vectors = {};
  for (let start = 0; start < routes.length; start += CHUNK_SIZE) {
    const chunk = routes.slice(start, start + CHUNK_SIZE);
    const { embeddings } = await embedMany({
      model,
      values: chunk.map((r) => r.text),
      maxRetries: 1,
      providerOptions: {
        google: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: DIMENSIONS },
      },
      abortSignal: AbortSignal.timeout(30000),
    });
    chunk.forEach((route, index) => {
      if (vectors[route.routeId]) {
        throw new Error(`routeId duplikat terdeteksi: ${route.routeId}`);
      }
      vectors[route.routeId] = { ...quantizeInt8(embeddings[index]), textHash: computeTextHash(route.text) };
    });
    console.log(`Chunk ${start + chunk.length}/${routes.length} selesai`);
    if (start + CHUNK_SIZE < routes.length) await sleep(CHUNK_DELAY_MS);
  }

  if (Object.keys(vectors).length !== routes.length) {
    throw new Error(`Jumlah vektor (${Object.keys(vectors).length}) tidak sama dengan rute (${routes.length})`);
  }

  const asset = { model: EMBEDDING_MODEL, dimensions: DIMENSIONS, vectors };
  const outPath = join(root, "src", "lib", "nav-bot", "llm", "route-embeddings.json");
  writeFileSync(outPath, JSON.stringify(asset));
  console.log(`Tersimpan: ${outPath} (${Object.keys(vectors).length} vektor)`);
}

main().catch((error) => {
  console.error("Gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
