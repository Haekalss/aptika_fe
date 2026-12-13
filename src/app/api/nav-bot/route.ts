import { NextRequest, NextResponse } from "next/server";
import {
  generateNavSuccessReply,
  isLlmNavNavigationEnabled,
  isOffTopicForNavBot,
  OFF_TOPIC_REPLY,
  streamNavBotReply,
  suggestNavRouteWithLlm,
} from "@/lib/nav-bot/llm/llm";
import { getBearerTokenKey, verifyNavBotUser } from "@/lib/nav-bot/llm/auth";
import { sanitizeNavHistory } from "@/lib/nav-bot/llm/history";
import { recordNavDecision } from "@/lib/nav-bot/llm/decision-alerts";
import { canEscalateToSuggestion, matchNavigationIntent, isGibberishOrAmbiguous } from "@/lib/nav-bot/routing/matcher";
import { createSlidingWindowLimiter, getNavBotRateLimitKey } from "@/lib/nav-bot/llm/rate-limit";
import { getNavRouteId, UserRole } from "@/lib/nav-bot/routing/route-registry";

const rateLimitPerMinute = (() => {
  const parsed = Number.parseInt(process.env.NAVBOT_RATE_LIMIT_PER_MINUTE ?? "30", 10);
  return Number.isFinite(parsed) ? parsed : 30;
})();
const navBotLimiter = createSlidingWindowLimiter(rateLimitPerMinute, 60_000);
const navBotUserLimiter = createSlidingWindowLimiter(rateLimitPerMinute, 60_000);

function logDecision(fields: Record<string, unknown> & { _alertQuery?: string }) {
  const { _alertQuery, ...safeFields } = fields;
  const alert = recordNavDecision(safeFields, _alertQuery ?? "");
  console.info(
    "[nav-bot] decision",
    JSON.stringify(alert ? { ...safeFields, alert } : safeFields)
  );
  if (alert) {
    console.error("[nav-bot] ALERT", JSON.stringify({ alert, ...safeFields }));
  }
}

function chatResponse(reply: string, status = 200) {
  return NextResponse.json({ status: "chat", action: "chat", reply }, { status });
}

const RATE_LIMIT_REPLY =
  "Maaf, terlalu banyak permintaan dalam satu menit. Tunggu sebentar lalu coba lagi ya.";

async function replyWithTimeout(title: string): Promise<string | null> {
  const replyPromise = generateNavSuccessReply(title);
  const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000));
  return Promise.race([replyPromise, timeoutPromise]);
}

export async function POST(req: NextRequest) {
  try {
    if (!navBotLimiter.check(getNavBotRateLimitKey(req.headers))) {
      logDecision({ status: "chat", action: "chat", reason: "rate_limited" });
      return chatResponse(RATE_LIMIT_REPLY, 429);
    }

    // Fase 1: autentikasi wajib — role diturunkan dari token, bukan body.
    const authHeader = req.headers.get("authorization");
    const authUser = await verifyNavBotUser(authHeader);
    if (!authUser) {
      logDecision({ status: "chat", action: "chat", reason: "unauthenticated" });
      return chatResponse("Sesi Anda berakhir. Silakan login kembali untuk memakai Asisten Navigasi Aptika.", 401);
    }

    const userKey = getBearerTokenKey(authHeader);
    if (userKey && !navBotUserLimiter.check(`user:${userKey}`)) {
      logDecision({ status: "chat", action: "chat", reason: "rate_limited_user" });
      return chatResponse(RATE_LIMIT_REPLY, 429);
    }

    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query : "";
    const role: UserRole = authUser.role;
    // Riwayat percakapan dari client — selalu disanitasi ulang di server.
    const history = sanitizeNavHistory(body?.messages);
    const llmNavigationEnabled = isLlmNavNavigationEnabled();

    const result = matchNavigationIntent(query, role);

    if (result.status === "matched" && result.target) {
      const llmReply = await replyWithTimeout(result.target.title);
      const decision = {
        ...result,
        routeId: result.routeId ?? getNavRouteId(result.target),
        reply: llmReply ?? undefined,
      };
      logDecision({
        status: decision.status,
        action: decision.action,
        routeId: decision.routeId,
        confidence: decision.confidence,
        needsConfirmation: decision.needsConfirmation,
        llmNavigationEnabled,
        _alertQuery: query,
      });
      return NextResponse.json(decision);
    }

    if (result.status === "chat" || result.status === "not_found") {
      // Balasan deterministik final (smalltalk sapaan): jangan dieskalasi
      // ke suggestion LLM/semantik — bug "halo" diarahkan ke Dashboard.
      if (result.terminalReply && result.reply) {
        logDecision({ status: "chat", action: "chat", reason: "terminal_reply", llmNavigationEnabled, _alertQuery: query });
        return NextResponse.json(result);
      }

      if (isGibberishOrAmbiguous(query)) {
        logDecision({ status: "chat", action: "chat", reason: "gibberish", llmNavigationEnabled, _alertQuery: query });
        return NextResponse.json({
          ...result,
          status: "chat",
          reply: "Ketik nama menu atau pertanyaan seputar Aptika Tools ya (misal: 'nota dinas' atau 'tambah aset').",
        });
      }

      if (isOffTopicForNavBot(query)) {
        logDecision({ status: "chat", action: "chat", reason: "off_topic", llmNavigationEnabled, _alertQuery: query });
        return NextResponse.json({
          ...result,
          status: "chat",
          reply: OFF_TOPIC_REPLY,
        });
      }

      // Pertanyaan/data dijawab jalur chat; usulan navigasi hanya untuk intent berpindah halaman.
      const suggestion = canEscalateToSuggestion(result, query)
        ? await suggestNavRouteWithLlm(query, role, history)
        : null;
      if (suggestion) {
        const decision = {
          status: "matched" as const,
          target: suggestion.target,
          routeId: getNavRouteId(suggestion.target),
          confidence: suggestion.confidence,
          needsConfirmation: suggestion.needsConfirmation,
          action: suggestion.needsConfirmation ? ("suggest" as const) : ("navigate" as const),
          suggestions: suggestion.needsConfirmation ? [suggestion.target] : [],
          reply: suggestion.needsConfirmation
            ? `Mungkin yang Anda maksud halaman ${suggestion.target.title}. Silakan klik untuk membuka.`
            : `Saya arahkan ke halaman ${suggestion.target.title}.`,
        };
        logDecision({
          status: decision.status,
          action: decision.action,
          routeId: decision.routeId,
          confidence: decision.confidence,
          needsConfirmation: decision.needsConfirmation,
          source: "llm",
          historyMessages: history.length,
          llmNavigationEnabled,
          _alertQuery: query,
        });
        return NextResponse.json(decision);
      }

      const streamResult = streamNavBotReply(query, role, authHeader ?? undefined, history);
      if (streamResult) {
        logDecision({ status: "chat", action: "chat", reason: "llm_stream", historyMessages: history.length, llmNavigationEnabled, _alertQuery: query });
        return streamResult.toTextStreamResponse();
      }
    }

    const decision = {
      ...result,
      action:
        result.status === "short_form"
          ? ("open_form" as const)
          : result.status === "ambiguous"
            ? ("suggest" as const)
            : result.action,
      routeId: result.target ? (result.routeId ?? getNavRouteId(result.target)) : result.routeId,
    };
    logDecision({
      status: decision.status,
      action: decision.action,
      routeId: decision.routeId,
      confidence: decision.confidence,
      llmNavigationEnabled,
      _alertQuery: query,
    });
    return NextResponse.json(decision);
  } catch (error) {
    console.error("[nav-bot] Request gagal:", error);
    return NextResponse.json(
      { status: "not_found", suggestions: [] },
      { status: 400 }
    );
  }
}
