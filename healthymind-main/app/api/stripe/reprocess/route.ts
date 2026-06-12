import { NextResponse } from "next/server";
import { WebhookRetrySystem } from "@/lib/stripe/webhook-retry";
import { Logger } from "@/lib/logger";

/**
 * POST /api/stripe/reprocess — Admin endpoint to manually reprocess failed webhook events.
 * GET  /api/stripe/reprocess — Get all failed events for admin review.
 */

export async function POST() {
  try {
    const result = await WebhookRetrySystem.reprocessAll();
    Logger.info("[Stripe] Manual reprocess completed", result);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    Logger.error("[Stripe] Reprocess failed", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  const events = WebhookRetrySystem.getFailedEvents();
  return NextResponse.json({ events, count: events.length });
}
