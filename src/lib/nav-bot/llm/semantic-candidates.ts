import { embed, embedMany } from "ai";
import type { NavMatchCandidate } from "../routing/matcher";
import { getNavRouteId, NAV_ROUTE_REGISTRY, type NavRouteItem, type UserRole } from "../routing/route-registry";
import { buildRouteEmbeddingText, filterCurrentEmbeddings } from "./embedding-integrity";
import { getEmbeddingModel, isSemanticMatchingEnabled } from "./llm-model";
import * as routeEmbeddingsModule from "./route-embeddings.json";

/** Cosine minimum agar rute masuk kandidat semantik. Kalibrasi dari dataset Fase 6/7. */
export const SEMANTIC_MIN_SIMILARITY = 0.45;
const EMBEDDING_DIMENSIONS = 768;

function logSemanticFailure(context: string, error: unknown) {
  console.error(`[nav-bot] ${context}:`, error instanceof Error ? error.message.slice(0, 200) : error);
}

export interface SemanticCandidate {
  route: NavRouteItem;
  similarity: number;
}

export { buildRouteEmbeddingText };

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Gabung kandidat keyword & semantik: union per routeId, skor akhir =
 * maksimum dari keduanya. Murni (tanpa jaringan) agar mudah diuji.
 */
export function blendSemanticCandidates(
  keywordCandidates: NavMatchCandidate[],
  semanticCandidates: SemanticCandidate[],
  limit = 10
): NavMatchCandidate[] {
  const byId = new Map<string, NavMatchCandidate>();
  for (const candidate of keywordCandidates) {
    byId.set(getNavRouteId(candidate.route), { ...candidate });
  }
  for (const candidate of semanticCandidates) {
    const id = getNavRouteId(candidate.route);
    const existing = byId.get(id);
    if (!existing || candidate.similarity > existing.score) {
      byId.set(id, { route: candidate.route, score: candidate.similarity });
    }
  }
  return [...byId.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Dekode vektor int8 terkuantisasi dari aset precompute (lihat scripts/generate-navbot-embeddings.mjs). */
export function decodeInt8Vector(entry: { scale: number; data: string }): number[] {
  const bytes = Buffer.from(entry.data, "base64");
  return Array.from(bytes, (byte) => (byte - 128) * entry.scale);
}

interface CachedRouteEmbeddings {
  routeId: string;
  vector: number[];
  textHash?: string;
}

let routeEmbeddingsCache: CachedRouteEmbeddings[] | null = null;
let routeEmbeddingsFailureAt = 0;

function loadPrecomputedEmbeddings(): CachedRouteEmbeddings[] | null {
  // Import JSON bisa berbentuk modul itu sendiri atau { default } tergantung
  // transpiler (CJS harness vs bundler Next) — normalisasi keduanya.
  const raw = routeEmbeddingsModule as unknown as {
    model?: string;
    dimensions?: number;
    vectors?: Record<string, { scale: number; data: string; textHash?: string }>;
    default?: { model?: string; vectors?: Record<string, { scale: number; data: string; textHash?: string }> };
  };
  const asset = raw?.vectors ? raw : raw?.default;
  if (!asset?.model || asset.model !== (process.env.NAVBOT_EMBEDDING_MODEL?.trim() || "gemini-embedding-001")) {
    return null;
  }
  const vectors = asset.vectors ?? {};
  const decoded = filterCurrentEmbeddings(
    Object.entries(vectors).map(([routeId, entry]) => ({
      routeId,
      vector: decodeInt8Vector(entry),
      textHash: entry.textHash,
    })),
    NAV_ROUTE_REGISTRY
  );
  return decoded.length > 0 ? decoded : null;
}

async function getRouteEmbeddings(): Promise<CachedRouteEmbeddings[] | null> {
  if (routeEmbeddingsCache) return routeEmbeddingsCache;

  // Jalur utama: aset precompute (runtime hanya embed query). Batch lazy
  // di bawah hanya fallback — di free tier batch 112 konten melampaui
  // kuota 100 konten/menit sehingga hampir selalu gagal di sana.
  const precomputed = loadPrecomputedEmbeddings();
  if (precomputed) {
    routeEmbeddingsCache = precomputed;
    return routeEmbeddingsCache;
  }
  // Cooldown 60 dtk setelah kegagalan agar tidak menghantam API tiap request.
  if (Date.now() - routeEmbeddingsFailureAt < 60_000) return null;

  const model = getEmbeddingModel();
  if (!model) return null;

  try {
    const routes = NAV_ROUTE_REGISTRY;
    const { embeddings } = await embedMany({
      model,
      values: routes.map(buildRouteEmbeddingText),
      // Tanpa retry: batch 112 konten bisa menghabiskan kuota free tier
      // bila di-retry; cooldown 60 dtk di bawah mencegah storm berulang.
      maxRetries: 0,
      providerOptions: {
        google: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: EMBEDDING_DIMENSIONS },
      },
      abortSignal: AbortSignal.timeout(15000),
    });
    routeEmbeddingsCache = routes.map((route, index) => ({
      routeId: getNavRouteId(route),
      vector: embeddings[index] ?? [],
    }));
    return routeEmbeddingsCache;
  } catch (error) {
    routeEmbeddingsFailureAt = Date.now();
    logSemanticFailure("embedding rute gagal (fail-open ke keyword)", error);
    return null;
  }
}

/** Kandidat semantik untuk satu query; [] bila nonaktif/gagal (fail-open). */
export async function getSemanticCandidates(query: string, role: UserRole, limit = 10): Promise<SemanticCandidate[]> {
  if (!isSemanticMatchingEnabled() || !query.trim()) return [];

  const model = getEmbeddingModel();
  if (!model) return [];

  try {
    const [routeEmbeddings, queryResult] = await Promise.all([
      getRouteEmbeddings(),
      embed({
        model,
        value: query,
        maxRetries: 1,
        providerOptions: {
          google: { taskType: "RETRIEVAL_QUERY", outputDimensionality: EMBEDDING_DIMENSIONS },
        },
        abortSignal: AbortSignal.timeout(8000),
      }),
    ]);
    if (!routeEmbeddings) return [];

    const allowedIds = new Set(
      NAV_ROUTE_REGISTRY.filter((r) => r.allowedRoles.includes(role)).map(getNavRouteId)
    );

    return routeEmbeddings
      .filter((entry) => allowedIds.has(entry.routeId))
      .map((entry) => {
        const route = NAV_ROUTE_REGISTRY.find((r) => getNavRouteId(r) === entry.routeId)!;
        return { route, similarity: cosineSimilarity(queryResult.embedding, entry.vector) };
      })
      .filter((candidate) => candidate.similarity >= SEMANTIC_MIN_SIMILARITY)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  } catch (error) {
    logSemanticFailure("semantic matching gagal (fail-open ke keyword)", error);
    return [];
  }
}

/**
 * Gabungkan kandidat keyword dengan kandidat semantik. Semua kegagalan
 * di dalam getSemanticCandidates sudah fail-open, jadi fungsi ini aman
 * dipanggil tanpa try/catch khusus.
 */
export async function withSemanticCandidates(
  query: string,
  role: UserRole,
  keywordCandidates: NavMatchCandidate[],
  limit = 10
): Promise<NavMatchCandidate[]> {
  if (!isSemanticMatchingEnabled()) return keywordCandidates;
  const semantic = await getSemanticCandidates(query, role, limit);
  if (semantic.length === 0) return keywordCandidates;
  return blendSemanticCandidates(keywordCandidates, semantic, limit);
}
