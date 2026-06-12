import { Redis } from "@upstash/redis";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * PHASE AA — Real-Time Scalability (Pub/Sub)
 * Uses Redis Pub/Sub to synchronize events across multiple server instances.
 * This ensures that real-time events reach clients regardless of which instance they are connected to.
 */

const redisUrl = env.UPSTASH_REDIS_REST_URL;
const redisToken = env.UPSTASH_REDIS_REST_TOKEN;

// Note: Upstash Redis REST API doesn't support traditional Pub/Sub. 
// For a true distributed Pub/Sub in a serverless environment, we use Redis Streams or a dedicated broker.
// Here we implement a Stream-based approach which works over REST and supports multiple consumers.

export class DistributedEventBus {
  private static STREAM_KEY = "events:distributed:stream";

  /**
   * Publish an event to the distributed stream.
   */
  static async publish(tenantId: string, eventType: string, payload: any): Promise<void> {
    if (!redisUrl || !redisToken) {
      Logger.warn("[DistributedEventBus] Redis not configured, skipping publish");
      return;
    }

    const redis = new Redis({ url: redisUrl, token: redisToken });
    
    try {
      await redis.xadd(this.STREAM_KEY, "*", {
        tenantId,
        eventType,
        payload: JSON.stringify(payload),
        timestamp: Date.now().toString(),
      });
      
      Logger.info(`[DistributedEventBus] Published ${eventType} for tenant ${tenantId}`);
    } catch (error) {
      Logger.error("[DistributedEventBus] Publish failed", error);
    }
  }

  /**
   * Fetch new events from the stream since a specific ID.
   * Used by the SSE handlers to pull updates across instances.
   */
  static async fetchEvents(lastId: string = "0"): Promise<{ id: string; data: any }[]> {
    if (!redisUrl || !redisToken) return [];

    const redis = new Redis({ url: redisUrl, token: redisToken });
    
    try {
      const results = await redis.xread(this.STREAM_KEY, lastId, {
        count: 50,
        blockMS: 0,
      });

      if (!results || (results as any[]).length === 0) return [];

      return (results as any[])[0].messages.map((m: any) => ({
        id: m.id,
        data: {
          ...m.attributes,
          payload: JSON.parse(m.attributes.payload as string),
        },
      }));
    } catch (error) {
      Logger.error("[DistributedEventBus] Fetch failed", error);
      return [];
    }
  }
}
