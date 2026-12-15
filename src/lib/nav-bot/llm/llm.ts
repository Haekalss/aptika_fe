import { generateText, stepCountIs, streamText } from "ai";
import type { NavHistoryMessage } from "./history";
import {
  getChatGeminiModel,
  getFallbackModelNames,
  getGeminiModelByName,
} from "./llm-model";
import { findMenuContextHint, NAVBOT_SYSTEM_PROMPT } from "./llm-prompt";
import { createNavBotTools } from "./llm-tools";

// Guardrail topik ada di modul murni guardrails.ts; re-export menjaga
// kompatibilitas pemanggil lama (route handler).
export { isOffTopicForNavBot, OFF_TOPIC_REPLY } from "./guardrails";
export { isLlmNavNavigationEnabled } from "./llm-model";
export { suggestNavRouteWithLlm } from "./llm-suggest";
export type { LlmNavSuggestion } from "./llm-suggest";

export function streamNavBotReply(
  query: string,
  role: "user" | "admin",
  authHeader?: string,
  history: NavHistoryMessage[] = []
) {
  const model = getChatGeminiModel();
  if (!model) return null;

  const menuHint = findMenuContextHint(query, role);

  return streamText({
    model,
    system: NAVBOT_SYSTEM_PROMPT,
    messages: [
      ...history.map((msg) => ({ role: msg.role, content: msg.content })),
      { role: "user" as const, content: `[Role: ${role}] ${query}${menuHint}` },
    ],
    tools: createNavBotTools(role, authHeader),
    stopWhen: stepCountIs(3),
    maxOutputTokens: 220,
    temperature: 0.5,
    abortSignal: AbortSignal.timeout(20000),
    onError: ({ error }) => {
      console.error("[nav-bot] Gemini stream error:", error);
    },
  });
}

export async function generateNavSuccessReply(title: string): Promise<string | null> {
  for (const modelName of getFallbackModelNames()) {
    const model = getGeminiModelByName(modelName);
    if (!model) return null;

    try {
      const { text } = await generateText({
        model,
        system:
          "Kamu Asisten Navigasi Aptika yang ramah dan santai. Buat 1 kalimat sangat singkat (maksimal 10 kata) dalam Bahasa Indonesia untuk mengantar pengguna ke halaman tujuan. Jangan pakai tanda kutip.",
        prompt: `Antar ke halaman: ${title}`,
        maxOutputTokens: 50,
        temperature: 0.85,
        abortSignal: AbortSignal.timeout(6000),
      });
      const trimmed = text.trim();
      if (trimmed) return trimmed;
    } catch (error) {
      console.error(`[nav-bot] Gemini ${modelName} gagal:`, error);
      // Coba model cadangan berikutnya
    }
  }
  return null;
}
