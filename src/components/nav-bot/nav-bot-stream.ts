import { NavRouteItem, UserRole } from "@/lib/nav-bot/route-registry";

export async function requestChatStream(
  query: string,
  role: UserRole,
  fallbackText: string,
  onJsonReply: (replyText: string) => void,
  onStreamStart: () => string,
  onStreamChunk: (msgId: string, accumulated: string) => void
) {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch("/api/nav-bot", {
      method: "POST",
      headers,
      body: JSON.stringify({ query, role }),
    });
    if (!res.ok) throw new Error("API error");

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const apiResult = await res.json();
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, role }),
    });
    if (!res.ok) return fallbackReply;
    const apiResult = await res.json();
    return apiResult?.reply || fallbackReply;
  } catch {
    return fallbackReply;
  }
}
