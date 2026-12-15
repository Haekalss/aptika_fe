export interface NavHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

/** Maksimum giliran yang dipertahankan (≈10 pasang user+assistant). */
export const MAX_HISTORY_MESSAGES = 20;
/** Panjang maksimum satu pesan riwayat. */
export const MAX_MESSAGE_CHARS = 1000;
/** Anggaran total karakter riwayat yang dikirim ke LLM. */
export const MAX_HISTORY_TOTAL_CHARS = 8000;

/**
 * Validasi & normalisasi riwayat dari sumber tak tepercaya (body request):
 * hanya role user/assistant dan konten string non-kosong yang diterima.
 */
export function sanitizeNavHistory(input: unknown): NavHistoryMessage[] {
  if (!Array.isArray(input)) return [];

  const clean: NavHistoryMessage[] = [];
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string") continue;
    const trimmed = content.trim().replace(/\s+/g, " ");
    if (!trimmed) continue;
    clean.push({ role, content: trimmed.slice(0, MAX_MESSAGE_CHARS) });
  }
  return truncateNavHistory(clean);
}

/**
 * Potong riwayat dari pesan terlama: batasi jumlah pesan dan total
 * karakter, lalu buang pesan assistant di awal agar konteks mulai dari
 * pesan user.
 */
export function truncateNavHistory(messages: NavHistoryMessage[]): NavHistoryMessage[] {
  let result = messages.slice(-MAX_HISTORY_MESSAGES);

  let total = result.reduce((sum, msg) => sum + msg.content.length, 0);
  while (result.length > 1 && total > MAX_HISTORY_TOTAL_CHARS) {
    total -= result[0].content.length;
    result = result.slice(1);
  }

  if (result.length > 1 && result[0].role === "assistant") {
    result = result.slice(1);
  }
  return result;
}

/** Representasi teks riwayat singkat untuk prompt (rujukan konteks). */
export function formatNavHistoryForPrompt(messages: NavHistoryMessage[]): string {
  return messages
    .slice(-6)
    .map((msg) => `${msg.role === "user" ? "Pengguna" : "Asisten"}: ${msg.content}`)
    .join("\n");
}
