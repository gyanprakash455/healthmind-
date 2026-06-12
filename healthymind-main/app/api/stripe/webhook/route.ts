import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { BillingService } from "@/lib/services/billing.service";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

// Initialise Stripe using the validated env singleton.
// env.STRIPE_SECRET_KEY is guaranteed non-empty by Zod schema.
const stripe = new Stripe(env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-04-22.dahlia",
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    Logger.error("Missing stripe-signature header");
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  // Guard: webhook secret must be configured. Without it, constructEvent will
  // throw — but we fail early with a clear message instead of an opaque crash.
  if (!env.STRIPE_WEBHOOK_SECRET) {
    Logger.error("[Stripe Webhook] STRIPE_WEBHOOK_SECRET is not configured. Cannot verify signature.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    Logger.error(`Stripe Webhook signature verification failed: ${msg}`);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    // Check Idempotency
    const isProcessed = await BillingService.isEventProcessed(event.id);
    if (isProcessed) {
      Logger.info(`Stripe event ${event.id} already processed. Skipping.`);
      return NextResponse.json({ received: true, skipped: true });
    }

    // Process event based on type
    switch (event.type) {
      case "checkout.session.completed":
        await BillingService.handleCheckoutSessionCompleted(event.data.object);
        break;
      case "invoice.payment_succeeded":
        await BillingService.handleInvoicePaymentSucceeded(event.data.object);
        break;
      case "invoice.payment_failed":
        await BillingService.handleInvoicePaymentFailed(event.data.object);
        break;
      case "customer.subscription.updated":
        await BillingService.handleSubscriptionUpdated(event.data.object);
        break;
      case "customer.subscription.deleted":
        await BillingService.handleSubscriptionDeleted(event.data.object);
        break;
      default:
        Logger.info(`Unhandled event type: ${event.type}`);
    }

    // Mark as processed
    await BillingService.markEventProcessed(event.id, event.type, event);

    return NextResponse.json({ received: true });
  } catch (error: any) {
    Logger.error(`Error processing Stripe event ${event.id}: ${error.message}`);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
