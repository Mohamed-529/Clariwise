import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/server-guards";
import { generateReplyProposals } from "@/lib/reconcile";
import type { BriefAnalysis } from "@/lib/types";

const MAX_BODY_BYTES = 64 * 1024;

const ReconcileReqSchema = z.object({
  brief: z.object({
    id: z.string(),
    items: z.array(z.any()),
    conflicts: z.array(z.any()),
    questions: z.array(z.any()),
    guardrails: z.array(z.any()).default([]),
    clientReplyLog: z.array(z.any()).default([]),
  }).passthrough(),
  clientReply: z.string().min(2).max(10000),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local-client";
    const limit = checkRateLimit(`reconcile:${ip}`);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many reconciliation requests. Wait briefly and try again." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Payload exceeds 64 KB limit." }, { status: 413 });
    }

    const parsed = ReconcileReqSchema.safeParse(JSON.parse(rawBody));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reconciliation payload." }, { status: 400 });
    }

    const proposals = generateReplyProposals(
      parsed.data.brief as unknown as BriefAnalysis,
      parsed.data.clientReply
    );
    return NextResponse.json({ proposals });
  } catch {
    return NextResponse.json({ error: "Unable to reconcile client reply." }, { status: 400 });
  }
}
