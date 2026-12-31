import { NextRequest, NextResponse } from "next/server";
import { checkBot } from "@/lib/bot-guard";
import { createHelpRequest } from "@/lib/help-requests";
import { helpRequestSchema } from "@/lib/help-request-schema";
import { getLaunchInfo } from "@/lib/launch-info";
import { getClientIp, rateLimitShared } from "@/lib/rate-limit";

const MAX_BODY_CHARS = 20_000;

function refuse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const limit = await rateLimitShared(`help-request:${ip}`, 10, 60 * 60 * 1000);
    if (!limit.success) return refuse("rate_limit", 429);

    const raw = await request.text();
    if (raw.length > MAX_BODY_CHARS) return refuse("too_large", 413);
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return refuse("invalid_input", 400);
    }

    const verdict = await checkBot(body, request, "help-request");
    if (verdict === "bot") return NextResponse.json({ success: true });
    if (verdict === "challenge_failed") return refuse("verification_failed", 400);

    const parsed = helpRequestSchema.safeParse(body);
    if (!parsed.success) return refuse("invalid_input", 400);

    if (parsed.data.kind === "kit" && !(await getLaunchInfo()).kit.open) return refuse("closed", 409);

    const result = await createHelpRequest(parsed.data);
    if (result === "too_many") return refuse("rate_limit", 429);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("[API] POST /requests error:", error instanceof Error ? error.name : "unknown");
    return refuse("server_error", 500);
  }
}
