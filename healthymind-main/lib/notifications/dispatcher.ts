import { Logger } from "@/lib/logger";
import { EmailService, EmailPayload } from "./email";
import { PushService, PushPayload } from "./push";
import { ResilientRedis } from "@/lib/cache/resilient-redis";

export type NotificationChannel = "email" | "push";

export interface NotificationRequest {
  id: string;
  channel: NotificationChannel;
  payload: EmailPayload | PushPayload;
  retryCount: number;
  maxRetries: number;
  status: "pending" | "sent" | "failed" | "dead";
  createdAt: string;
  lastAttemptAt?: string;
  error?: string;
}

/**
 * Notification Deduplicator
 * Prevents spamming the user with duplicate notifications within a short window.
 */
class NotificationDeduplicator {
  private static TTL = 300; // 5 minutes

  static async isDuplicate(payload: any): Promise<boolean> {
    // Generate a simple hash of the payload
    const hash = btoa(JSON.stringify(payload)).substring(0, 64);
    const key = `notif_dedupe:${hash}`;
    
    const exists = await ResilientRedis.get(key);
    if (exists) return true;

    await ResilientRedis.set(key, "1", this.TTL);
    return false;
  }
}

import { SideEffectRegistry } from "@/lib/core/events/side-effect-registry";

/**
 * Notification Dispatcher with Retry Queue
 * Failed notifications retry up to 3 times before moving to DLQ.
 */
export class NotificationDispatcher {
  private static retryQueue: NotificationRequest[] = [];
  private static deadLetterQueue: NotificationRequest[] = [];

  /**
   * Dispatch a notification with automatic retry on failure.
   */
  static async dispatch(channel: NotificationChannel, payload: EmailPayload | PushPayload, maxRetries: number = 3): Promise<string | null> {
    const id = crypto.randomUUID();

    // 1. Exactly-Once Enforcement via Durable Registry
    // We use the payload's intent or a stable ID if available, otherwise the generated ID.
    const sideEffectKey = (payload as any).id || id;
    if (!(await SideEffectRegistry.shouldExecute(sideEffectKey, `dispatch_${channel}`))) {
      Logger.warn("[NotificationDispatcher] Skipping duplicate side-effect", { channel, sideEffectKey });
      return null;
    }

    const request: NotificationRequest = {
      id,
      channel,
      payload,
      retryCount: 0,
      maxRetries,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    await this.process(request);
    return id;
  }

  /**
   * Process a single notification request.
   */
  private static async process(request: NotificationRequest): Promise<void> {
    request.lastAttemptAt = new Date().toISOString();

    try {
      let result: { success: boolean; error?: string };

      if (request.channel === "email") {
        result = await EmailService.send(request.payload as EmailPayload);
      } else if (request.channel === "push") {
        result = await PushService.send(request.payload as PushPayload);
      } else {
        throw new Error(`Unknown channel: ${request.channel}`);
      }

      if (result.success) {
        request.status = "sent";
        Logger.info(`[NotificationDispatcher] Notification ${request.id} sent via ${request.channel}`);
      } else {
        throw new Error(result.error || "Unknown delivery failure");
      }
    } catch (error: any) {
      request.retryCount++;
      request.error = error.message;

      if (request.retryCount >= request.maxRetries) {
        request.status = "dead";
        this.deadLetterQueue.push(request);
        Logger.error(`[NotificationDispatcher] Notification ${request.id} moved to DLQ after ${request.maxRetries} retries`, error);
      } else {
        request.status = "failed";
        this.retryQueue.push(request);
        const delay = Math.pow(2, request.retryCount) * 1000;
        Logger.warn(`[NotificationDispatcher] Notification ${request.id} failed, retrying in ${delay}ms`);
        setTimeout(() => this.retryPending(), delay);
      }
    }
  }

  /**
   * Retry all pending notifications in the queue.
   */
  private static async retryPending(): Promise<void> {
    const pending = this.retryQueue.filter((n) => n.status === "failed");
    this.retryQueue = this.retryQueue.filter((n) => n.status !== "failed");

    for (const request of pending) {
      await this.process(request);
    }
  }

  /**
   * Get DLQ for admin review.
   */
  static getDeadLetterQueue(): NotificationRequest[] {
    return [...this.deadLetterQueue];
  }
}
