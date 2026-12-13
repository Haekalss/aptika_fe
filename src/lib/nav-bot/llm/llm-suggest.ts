import { generateText } from "ai";
import { formatNavHistoryForPrompt, NavHistoryMessage } from "./history";
import { getNavRouteCandidates } from "../routing/matcher";
import { getPrimaryGeminiModel, isLlmNavNavigationEnabled } from "./llm-model";
import {
  getNavRouteId,
  NAV_LLM_AUTO_NAVIGATE_MIN_CONFIDENCE,
  NavRouteItem,
  UserRole,
  validateNavRouteTarget,
} from "../routing/route-registry";

export interface LlmNavSuggestion {
  target: NavRouteItem;
  confidence: number;
  needsConfirmation: boolean;
}

function parseSuggestionJson(text: string): { routeId?: unknown; confidence?: unknown } | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed: unknown = JSON.parse(match[0]);
    if (parsed && typeof parsed === "object") return parsed as { routeId?: unknown; confidence?: unknown };
    return null;
  } catch {
    return null;
  }
}

/**
 * Minta LLM memilih satu route dari kandidat hasil matcher longgar.
 * Hasil LLM tidak dipercaya mentah: routeId wajib lolos
 * validateNavRouteTarget (terdaftar + sesuai role) sebelum dikembalikan.
 * Mengembalikan null bila dimatikan (flag), tidak ada kandidat, model
 * tidak terkonfigurasi, atau jawaban LLM tidak valid.
 */
export async function suggestNavRouteWithLlm(
  query: string,
  role: UserRole,
  history: NavHistoryMessage[] = []
): Promise<LlmNavSuggestion | null> {
  if (!isLlmNavNavigationEnabled()) return null;

  const model = getPrimaryGeminiModel();
  if (!model) return null;

  let candidates = getNavRouteCandidates(query, role, 10);
  if (candidates.length === 0 && history.length > 0) {
    // Rujukan kontekstual ("buka yang tadi") tidak punya kata kunci sendiri —
    // ambil kandidat dari teks giliran terakhir pengguna.
    const lastUserTurn = [...history].reverse().find((msg) => msg.role === "user")?.content ?? "";
    if (lastUserTurn) candidates = getNavRouteCandidates(`${lastUserTurn} ${query}`, role, 10);
  }
  if (candidates.length === 0) return null;

  const historyContext = formatNavHistoryForPrompt(history);

  const candidateList = candidates
    .map(
      ({ route }) =>
        `- routeId: ${getNavRouteId(route)} | ${route.title} (${route.category}): ${route.description}`
    )
    .join("\n");

  try {
    const { text } = await generateText({
      model,
      system:
        "Kamu memilih halaman tujuan untuk Asisten Navigasi Aptika. Balas HANYA JSON valid tanpa teks lain, format: {\"routeId\": string|null, \"confidence\": number}. Pilih routeId hanya dari daftar kandidat. Isi null bila tidak ada kandidat yang cocok dengan maksud pengguna. Confidence 0-1: ≥0.85 hanya bila sangat yakin, di bawah itu bila ragu. Jangan memilih halaman tambah/formulir kecuali pengguna jelas meminta membuat data baru.",
      prompt: `Permintaan pengguna saat ini: "${query}"${historyContext ? `\n\nRiwayat percakapan sebelumnya (untuk rujukan seperti "halaman itu"):\n${historyContext}` : ""}\n\nKandidat halaman:\n${candidateList}`,
      maxOutputTokens: 80,
      temperature: 0,
      abortSignal: AbortSignal.timeout(8000),
    });

    const parsed = parseSuggestionJson(text);
    if (!parsed || typeof parsed.routeId !== "string") return null;

    const confidence =
      typeof parsed.confidence === "number" && Number.isFinite(parsed.confidence)
        ? Math.min(1, Math.max(0, parsed.confidence))
        : 0;

    const target = validateNavRouteTarget(parsed.routeId, role);
    if (!target) {
      console.info("[nav-bot] usulan LLM ditolak validasi:", parsed.routeId);
      return null;
    }

    return {
      target,
      confidence,
      needsConfirmation: confidence < NAV_LLM_AUTO_NAVIGATE_MIN_CONFIDENCE,
    };
  } catch (error) {
    console.error("[nav-bot] usulan navigasi LLM gagal:", error);
    return null;
  }
}
