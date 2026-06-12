import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";
import { AlertManager } from "@/lib/core/obs/alerts";

/**
 * Stripe Webhook Retry System
 * Stores failed webhook events and retries with exponential backoff.
 */

export interface FailedWebhookEvent {
  id: string;
  eventId: string;
  eventType: string;
  payload: any;
  error: string;
  retryCount: number;
  maxRetries: number;
  nextRetryAt: string;
  createdAt: string;
  status: "pending" | "retrying" | "resolved" | "dead";
}

export class WebhookRetrySystem {
  private static failedEvents = new Map<string, FailedWebhookEvent>();

  /**
   * Record a failed webhook event for retry.
   */
  static async recordFailure(eventId: string, eventType: string, payload: any, error: string): Promise<void> {
    const id = crypto.randomUUID();
    const event: FailedWebhookEvent = {
      id,
      eventId,
      eventType,
      payload,
      error,
      retryCount: 0,
      maxRetries: 5,
      nextRetryAt: new Date(Date.now() + 60_000).toISOString(), // 1 min
      createdAt: new Date().toISOString(),
      status: "pending",
    };

    this.failedEvents.set(eventId, event);
    Logger.error(`[WebhookRetry] Recorded failed event ${eventId} (${eventType}): ${error}`);

    // Schedule first retry
    setTimeout(() => this.retryEvent(eventId), 60_000);
  }

  /**
   * Retry a specific event.
   */
  static async retryEvent(eventId: string): Promise<boolean> {
    const event = this.failedEvents.get(eventId);
    if (!event || event.status === "resolved" || event.status === "dead") return false;

    event.retryCount++;
    event.status = "retrying";

    try {
      // Re-process the webhook event
      const { BillingService } = await import("@/lib/services/billing.service");

      switch (event.eventType) {
        case "checkout.session.completed":
          await BillingService.handleCheckoutSessionCompleted(event.payload);
          break;
        case "invoice.payment_succeeded":
          await BillingService.handleInvoicePaymentSucceeded(event.payload);
          break;
        case "invoice.payment_failed":
          await BillingService.handleInvoicePaymentFailed(event.payload);
          break;
        case "customer.subscription.updated":
          await BillingService.handleSubscriptionUpdated(event.payload);
          break;
        case "customer.subscription.deleted":
          await BillingService.handleSubscriptionDeleted(event.payload);
          break;
        default:
          Logger.warn(`[WebhookRetry] Unhandled event type in retry: ${event.eventType}`);
      }

      event.status = "resolved";
      Logger.info(`[WebhookRetry] Event ${eventId} resolved on retry #${event.retryCount}`);
      return true;
    } catch (err: any) {
      event.error = err.message;

      if (event.retryCount >= event.maxRetries) {
        event.status = "dead";
        Logger.error(`[WebhookRetry] Event ${eventId} moved to DLQ after ${event.maxRetries} retries`);
        AlertManager.trigger("payment_failure", 1, { eventId, eventType: event.eventType });
      } else {
        event.status = "pending";
        const delay = Math.pow(2, event.retryCount) * 60_000; // 2m, 4m, 8m, 16m, 32m
        event.nextRetryAt = new Date(Date.now() + delay).toISOString();
        setTimeout(() => this.retryEvent(eventId), delay);
        Logger.warn(`[WebhookRetry] Event ${eventId} retry #${event.retryCount} scheduled in ${delay / 1000}s`);
      }
      return false;
    }
  }

  /**
   * Manual reprocessing (admin endpoint).
   */
  static async reprocessAll(): Promise<{ processed: number; failed: number }> {
    let processed = 0;
    let failed = 0;

    for (const [eventId, event] of this.failedEvents) {
      if (event.status === "pending" || event.status === "dead") {
        event.retryCount = 0;
        event.status = "pending";
        const result = await this.retryEvent(eventId);
        result ? processed++ : failed++;
      }
    }

    return { processed, failed };
  }

  /**
   * Get all failed events for admin dashboard.
   */
  static getFailedEvents(): FailedWebhookEvent[] {
    return Array.from(this.failedEvents.values());
  }
}
