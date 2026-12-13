import { generateText, Output } from "ai";
import { z } from "zod";
import { isGreetingOrCasualQuery } from "./guardrails";
import { formatNavHistoryForPrompt, NavHistoryMessage } from "./history";
import { getNavRouteCandidates } from "../routing/matcher";
import {
  getPrimaryGeminiModel,
  isLlmNavNavigationEnabled,
  isStructuredSuggestionEnabled,
} from "./llm-model";
import { withSemanticCandidates } from "./semantic-candidates";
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

const suggestionSchema = z.object({
  routeId: z.string().nullable(),
  confidence: z.number().min(0).max(1),
});

type RawSuggestion = { routeId?: unknown; confidence?: unknown };

/**
 * Validasi murni hasil model (structured output maupun parse manual):
 * routeId wajib lolos validateNavRouteTarget, confidence di-clamp 0–1.
 * Dipisah dari panggilan jaringan agar mudah diuji deterministik.
 */
export function toLlmNavSuggestion(
  parsed: RawSuggestion | null,
  role: UserRole
): LlmNavSuggestion | null {
  if (!parsed || typeof parsed.routeId !== "string" || !parsed.routeId) return null;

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
}

/** Jalur legacy (flag structured mati): parse JSON dari teks jawaban model. */
function parseSuggestionJson(text: string): RawSuggestion | null {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed: unknown = JSON.parse(match[0]);
    if (parsed && typeof parsed === "object") return parsed as RawSuggestion;
    return null;
  } catch {
    return null;
  }
}

/**
 * Minta LLM memilih satu route dari kandidat (keyword + semantik bila aktif).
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

  // Sapaan pendek ("halo", "apa kabar") bukan intent navigasi — jangan
  // pernah diubah menjadi usulan halaman oleh LLM/semantik.
  const tokenCount = query.trim().split(/\s+/).filter(Boolean).length;
  if (tokenCount <= 3 && isGreetingOrCasualQuery(query)) return null;

  const model = getPrimaryGeminiModel();
  if (!model) return null;

  let retrievalQuery = query;
  let candidates = getNavRouteCandidates(query, role, 10);
  if (candidates.length === 0 && history.length > 0) {
    // Rujukan kontekstual ("buka yang tadi") tidak punya kata kunci sendiri —
    // ambil kandidat dari teks giliran terakhir pengguna.
    const lastUserTurn = [...history].reverse().find((msg) => msg.role === "user")?.content ?? "";
    if (lastUserTurn) {
      retrievalQuery = `${lastUserTurn} ${query}`;
      candidates = getNavRouteCandidates(retrievalQuery, role, 10);
    }
  }

  // Fase 7B: lengkapi kandidat keyword dengan kandidat semantik (fail-open).
  // Hanya bila hasil keyword lemah/kosong, agar panggilan embedding hemat.
  const topKeywordScore = candidates[0]?.score ?? 0;
  if (topKeywordScore < 0.72) {
    candidates = await withSemanticCandidates(retrievalQuery, role, candidates, 10);
  }
  if (candidates.length === 0) return null;

  const historyContext = formatNavHistoryForPrompt(history);

  const candidateList = candidates
    .map(
      ({ route }) =>
        `- routeId: ${getNavRouteId(route)} | ${route.title} (${route.category}): ${route.description}`
    )
    .join("\n");

  const system =
    "Kamu memilih halaman tujuan untuk Asisten Navigasi Aptika. Pilih routeId hanya dari daftar kandidat. Isi null bila tidak ada kandidat yang cocok dengan maksud pengguna. Confidence 0-1: ≥0.85 hanya bila sangat yakin, di bawah itu bila ragu. Jangan memilih halaman tambah/formulir kecuali pengguna jelas meminta membuat data baru.";
  const prompt = `Permintaan pengguna saat ini: "${query}"${historyContext ? `\n\nRiwayat percakapan sebelumnya (untuk rujukan seperti "halaman itu"):\n${historyContext}` : ""}\n\nKandidat halaman:\n${candidateList}`;

  try {
    if (isStructuredSuggestionEnabled()) {
      const { output } = await generateText({
        model,
        output: Output.object({
          schema: suggestionSchema,
          name: "nav_suggestion",
          description: "Route suggestion chosen from the provided candidates, or null when none fit.",
        }),
        system,
        prompt,
        maxOutputTokens: 80,
        temperature: 0,
        abortSignal: AbortSignal.timeout(8000),
      });
      return toLlmNavSuggestion(output, role);
    }

    const { text } = await generateText({
      model,
      system: `${system} Balas HANYA JSON valid tanpa teks lain, format: {"routeId": string|null, "confidence": number}.`,
      prompt,
      maxOutputTokens: 80,
      temperature: 0,
      abortSignal: AbortSignal.timeout(8000),
    });
    return toLlmNavSuggestion(parseSuggestionJson(text), role);
  } catch (error) {
    console.error("[nav-bot] usulan navigasi LLM gagal:", error);
    return null;
  }
}
