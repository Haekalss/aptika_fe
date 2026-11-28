import { NextRequest, NextResponse } from "next/server";
import { matchNavigationIntent } from "@/lib/nav-bot/matcher";
import { UserRole } from "@/lib/nav-bot/route-registry";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = typeof body?.query === "string" ? body.query : "";
    const role: UserRole = body?.role === "admin" ? "admin" : "user";

    const result = matchNavigationIntent(query, role);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { status: "not_found", suggestions: [] },
      { status: 400 }
    );
  }
}
