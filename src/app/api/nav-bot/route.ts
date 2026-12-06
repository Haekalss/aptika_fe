import { NextRequest, NextResponse } from "next/server";
import {
  generateNavSuccessReply,
  isOffTopicForNavBot,
  OFF_TOPIC_REPLY,
  streamNavBotReply,
} from "@/lib/nav-bot/llm";
import { matchNavigationIntent, isGibberishOrAmbiguous } from "@/lib/nav-bot/matcher";
import { UserRole } from "@/lib/nav-bot/route-registry";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query : "";
    const role: UserRole = body?.role === "admin" ? "admin" : "user";

    const result = matchNavigationIntent(query, role);

    if (result.status === "matched" && result.target) {
      const llmReply = await generateNavSuccessReply(result.target.title);
      return NextResponse.json({
        ...result,
        reply: llmReply ?? undefined,
      });
    }

    if (result.status === "chat" || result.status === "not_found") {
      if (isGibberishOrAmbiguous(query)) {
        return NextResponse.json({
          ...result,
          status: "chat",
          reply: "Ketik nama menu atau pertanyaan seputar Aptika Tools ya (misal: 'nota dinas' atau 'tambah aset').",
        });
      }

      if (isOffTopicForNavBot(query)) {
        return NextResponse.json({
          ...result,
          status: "chat",
          reply: OFF_TOPIC_REPLY,
        });
      }

      const authHeader = req.headers.get("authorization") ?? undefined;
      const streamResult = streamNavBotReply(query, role, authHeader);
      if (streamResult) {
        return streamResult.toTextStreamResponse();
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[nav-bot] Request gagal:", error);
    return NextResponse.json(
      { status: "not_found", suggestions: [] },
      { status: 400 }
    );
  }
}
