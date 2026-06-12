import { RedisCache } from "@/lib/cache/redis";
import { Logger } from "@/lib/logger";

/**
 * Stripe Idempotency Layer
 * Prevents duplicate processing of the same Stripe event.
 */
export class StripeIdempotency {
  private static TTL = 86400; // 24 hours

  /**
   * Checks if an event has already been processed.
   * If not, marks it as "processing".
   */
  static async checkAndLock(eventId: string): Promise<boolean> {
    const key = `stripe:event:${eventId}`;
    
    // Check if exists
    const status = await RedisCache.get(key);
    if (status) {
      Logger.warn(`[StripeIdempotency] Event ${eventId} already processed or in-progress`);
      return false;
    }

    // Lock it
    await RedisCache.set(key, "processing", this.TTL);
    return true;
  }

  /**
   * Marks an event as successfully processed.
   */
  static async resolve(eventId: string): Promise<void> {
    const key = `stripe:event:${eventId}`;
    await RedisCache.set(key, "resolved", this.TTL);
    Logger.info(`[StripeIdempotency] Event ${eventId} resolved`);
  }

  /**
   * Removes the lock if processing failed.
   */
  static async rollback(eventId: string): Promise<void> {
    const key = `stripe:event:${eventId}`;
    await RedisCache.delete(key);
    Logger.warn(`[StripeIdempotency] Event ${eventId} rolled back due to failure`);
  }
}
