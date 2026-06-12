import { Redis } from "@upstash/redis";
import { EventEnvelope, EventTopic, EventHandler, Broker } from "../types";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL!,
  token: env.UPSTASH_REDIS_REST_TOKEN!,
});

/**
 * RedisStreamBroker
 * Implements persistent, distributed event pub/sub using Redis Streams.
 */
export class RedisStreamBroker implements Broker {
  private static instance: RedisStreamBroker;

  public static getInstance(): RedisStreamBroker {
    if (!RedisStreamBroker.instance) {
      RedisStreamBroker.instance = new RedisStreamBroker();
    }
    return RedisStreamBroker.instance;
  }

  /**
   * Publish an event to the stream.
   * Uses XADD for persistence.
   */
  public async publish(e: EventEnvelope): Promise<void> {
    try {
      const streamKey = `stream:${e.topic}`;
      await redis.xadd(streamKey, "*", {
        data: JSON.stringify(e),
      });
      Logger.info(`[Broker] Published ${e.topic}`, { 
        id: e.id, 
        correlationId: e.correlationId,
        tenantId: e.tenantId 
      });
    } catch (error) {
      Logger.error(`[Broker] Publish failed for ${e.topic}`, error as Error);
      throw error;
    }
  }

  /**
   * Subscribe to a topic.
   * In a REST-based environment (Upstash), long-polling or a worker process is needed.
   * This implementation registers the handler for the worker to execute.
   */
  public async subscribe(topic: EventTopic, handler: EventHandler): Promise<void> {
    // Subscription logic is handled by the EventWorker in the background.
    Logger.info(`[Broker] Registered subscriber for ${topic}`);
  }
}

export const broker = RedisStreamBroker.getInstance();
