import { createGoogleGenerativeAI } from "@ai-sdk/google";

/**
 * Saklar rollback Fase 1: set NAVBOT_LLM_NAVIGATION=false untuk mematikan
 * usulan navigasi LLM (NavBot kembali ke matcher + chat seperti sebelumnya).
 */
export function isLlmNavNavigationEnabled(): boolean {
  return process.env.NAVBOT_LLM_NAVIGATION?.trim().toLowerCase() !== "false";
}

/** Fase 7A: structured output untuk usulan navigasi. Set "false" untuk kembali ke parse JSON manual. */
export function isStructuredSuggestionEnabled(): boolean {
  return process.env.NAVBOT_STRUCTURED_SUGGESTION?.trim().toLowerCase() !== "false";
}

/**
 * Fase 7B: semantic matching berbasis embeddings. Default aktif tetapi
 * fail-open — tanpa API key / saat embedding gagal, kandidat keyword lama
 * dipakai apa adanya. Set "false" untuk menonaktifkan total.
 */
export function isSemanticMatchingEnabled(): boolean {
  return process.env.NAVBOT_SEMANTIC_MATCHING?.trim().toLowerCase() !== "false";
}

const EMBEDDING_MODEL = process.env.NAVBOT_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";

function normalizeBackendApiUrl(raw?: string): string {
  const trimmed = raw?.trim().replace(/\/+$/, "") ?? "";
  if (!trimmed) return "https://aptikabe-production.up.railway.app/api";
  if (trimmed.endsWith("/api") || trimmed.includes("/api/")) return trimmed;
  return `${trimmed}/api`;
}

/**
 * URL API backend dari sisi server — cerminan logika fallback client
 * (`services/modules/client.ts`): NEXT_PUBLIC_API_URL eksplisit menang,
 * lalu NEXT_PUBLIC_API_URL_LOCAL (dev), lalu default production Railway.
 * Tanpa ini, server route gagal memanggil BE di environment yang
 * mengandalkan fallback client (NEXT_PUBLIC_API_URL tidak di-set).
 */
export function getBackendApiUrl(): string {
  return normalizeBackendApiUrl(
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
      process.env.NEXT_PUBLIC_API_URL_LOCAL?.trim() ||
      ""
  );
}

const PRIMARY_MODEL = process.env.NAVBOT_MODEL?.trim() || "gemini-3.5-flash-lite";
/**
 * Model khusus jalur chat streaming (Fase 6). Default sama dengan model
 * utama (Lite). Di staging, env ini bisa diisi model non-Lite untuk
 * membandingkan kualitas/biaya sebelum dipromosikan ke produksi.
 */
const CHAT_MODEL = process.env.NAVBOT_CHAT_MODEL?.trim() || PRIMARY_MODEL;
const FALLBACK_MODELS = [
  PRIMARY_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

export function getFallbackModelNames(): string[] {
  return FALLBACK_MODELS;
}

function getGoogleProvider() {
  const apiKey = process.env.NAVBOT_KEY?.trim();
  if (!apiKey) return null;
  return createGoogleGenerativeAI({ apiKey });
}

function getGeminiModel(modelName: string) {
  const google = getGoogleProvider();
  return google ? google(modelName) : null;
}

export function getEmbeddingModel() {
  const google = getGoogleProvider();
  return google ? google.embeddingModel(EMBEDDING_MODEL) : null;
}

export function getPrimaryGeminiModel() {
  return getGeminiModel(PRIMARY_MODEL);
}

export function getChatGeminiModel() {
  return getGeminiModel(CHAT_MODEL);
}

export function getGeminiModelByName(modelName: string) {
  return getGeminiModel(modelName);
}
