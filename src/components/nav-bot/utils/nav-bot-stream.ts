import { NavHistoryMessage, truncateNavHistory } from "@/lib/nav-bot/llm/history";
import { NavAction, NavRouteItem, UserRole } from "@/lib/nav-bot/routing/route-registry";

export interface NavServerDecision {
  status?: string;
  action?: NavAction;
  target?: NavRouteItem;
  routeId?: string;
  confidence?: number;
  needsConfirmation?: boolean;
  shortFormKey?: string;
  reply?: string;
  suggestions?: NavRouteItem[];
}

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function isActionableDecision(payload: NavServerDecision): boolean {
  return Boolean(
    payload.action === "navigate" ||
      payload.action === "open_form" ||
      payload.action === "suggest" ||
      payload.status === "matched" ||
      payload.status === "short_form" ||
      payload.status === "ambiguous"
  );
}

export async function requestChatStream(
  query: string,
  role: UserRole,
  fallbackText: string,
  onJsonReply: (replyText: string) => void,
  onStreamStart: () => string,
  onStreamChunk: (msgId: string, accumulated: string) => void,
  onDecision?: (payload: NavServerDecision) => boolean,
  history: NavHistoryMessage[] = []
) {
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json", ...getAuthHeaders() };

    const res = await fetch("/api/nav-bot", {
      method: "POST",
      headers,
      body: JSON.stringify({ query, role, messages: truncateNavHistory(history) }),
    });
    if (!res.ok) {
      // Permukaan pesan server untuk 401 (sesi berakhir) — jangan ditelan
      // menjadi teks fallback generik yang menyesatkan.
      if (res.status === 401) {
        let reply = "Sesi Anda berakhir. Silakan login kembali untuk memakai Asisten Navigasi Aptika.";
        try {
          const parsed = (await res.clone().json()) as { reply?: unknown };
          if (typeof parsed?.reply === "string" && parsed.reply.trim()) reply = parsed.reply;
        } catch { /* pakai pesan default di atas */ }
        onJsonReply(reply);
        return;
      }
      throw new Error("API error");
    }

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const apiResult = (await res.json()) as NavServerDecision;
      if (onDecision && isActionableDecision(apiResult) && onDecision(apiResult)) {
        return;
      }
      onJsonReply(apiResult?.reply || fallbackText);
      return;
    }

    if (!res.body) throw new Error("No stream body");

    const botMsgId = onStreamStart();
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      accumulated += decoder.decode(value, { stream: true });
      onStreamChunk(botMsgId, accumulated);
    }

    if (!accumulated.trim()) {
      onStreamChunk(botMsgId, fallbackText);
    }
  } catch {
    onJsonReply(fallbackText);
  }
}

export async function requestMatchedReply(
  query: string,
  role: UserRole,
  targetRoute: NavRouteItem,
  fallbackReply: string
): Promise<string> {
  try {
    const res = await fetch("/api/nav-bot", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...getAuthHeaders() },
      body: JSON.stringify({ query, role }),
    });
    if (!res.ok) return fallbackReply;
    const apiResult = await res.json();
    return apiResult?.reply || fallbackReply;
  } catch {
    return fallbackReply;
  }
}
