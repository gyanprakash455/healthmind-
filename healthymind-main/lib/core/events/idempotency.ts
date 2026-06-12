import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "../obs/logger";

/**
 * Event Idempotency Helper
 * Ensures that event handlers only process each unique event once.
 */
export class EventIdempotency {
  private static TTL = 3600 * 24; // 24 hours

  /**
   * Check if an event has already been processed and mark it as "processing" if not.
   * Returns true if it was already processed (duplicate).
   */
  static async checkAndMark(eventId: string, handlerName: string): Promise<boolean> {
    const key = `idempotency:event:${eventId}:${handlerName}`;
    
    // Check-and-set using Redis (atomic would be better but this is a good start)
    const status = await ResilientRedis.get(key);
    if (status === "completed") {
      Logger.warn(`[Idempotency] Skipping already completed event ${eventId} in ${handlerName}`);
      return true;
    }

    if (status === "processing") {
      Logger.warn(`[Idempotency] Event ${eventId} is currently being processed by ${handlerName}`);
      return true;
    }

    await ResilientRedis.set(key, "processing", this.TTL);
    return false;
  }

  /**
   * Mark an event as successfully processed.
   */
  static async resolve(eventId: string, handlerName: string): Promise<void> {
    const key = `idempotency:event:${eventId}:${handlerName}`;
    await ResilientRedis.set(key, "completed", this.TTL);
  }

  /**
   * Remove the processing lock if an event handler failed (to allow retry).
   */
  static async rollback(eventId: string, handlerName: string): Promise<void> {
    const key = `idempotency:event:${eventId}:${handlerName}`;
    await ResilientRedis.delete(key);
  }
}
