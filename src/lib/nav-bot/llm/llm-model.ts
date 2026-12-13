import { createGoogleGenerativeAI } from "@ai-sdk/google";

/**
 * Saklar rollback Fase 1: set NAVBOT_LLM_NAVIGATION=false untuk mematikan
 * usulan navigasi LLM (NavBot kembali ke matcher + chat seperti sebelumnya).
 */
export function isLlmNavNavigationEnabled(): boolean {
  return process.env.NAVBOT_LLM_NAVIGATION?.trim().toLowerCase() !== "false";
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

function getGeminiModel(modelName: string) {
  const apiKey = process.env.NAVBOT_KEY?.trim();
  if (!apiKey) return null;

  const google = createGoogleGenerativeAI({ apiKey });
  return google(modelName);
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
