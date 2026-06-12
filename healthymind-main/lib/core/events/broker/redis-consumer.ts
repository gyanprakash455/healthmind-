import { Redis } from "@upstash/redis";
import { EventEnvelope, EventTopic, EventHandler } from "../types";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";
import { enqueueRetry } from "../retry-queue";

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL!,
  token: env.UPSTASH_REDIS_REST_TOKEN!,
});

/**
 * RedisStreamConsumer
 * Distributed consumer for Redis Streams.
 * Supports consumer groups, idempotency, and error handling.
 */
export class RedisStreamConsumer {
  private static instance: RedisStreamConsumer;
  private handlers: Record<string, EventHandler> = {};
  private isRunning = false;
  private consumerId = `worker-${crypto.randomUUID().slice(0, 8)}`;
  private groupName = "event-bus-group";

  public static getInstance(): RedisStreamConsumer {
    if (!RedisStreamConsumer.instance) {
      RedisStreamConsumer.instance = new RedisStreamConsumer();
    }
    return RedisStreamConsumer.instance;
  }

  /**
   * Register a handler for a topic.
   */
  public registerHandler(topic: EventTopic, handler: EventHandler) {
    this.handlers[topic] = handler;
    Logger.info(`[Consumer] Handler registered for ${topic}`);
  }

  /**
   * Start the consumer loop.
   */
  public async start() {
    if (this.isRunning) return;
    this.isRunning = true;
    Logger.info(`[Consumer] Starting distributed consumer loop (${this.consumerId})`);

    // Ensure consumer groups exist for all registered topics
    await this.initGroups();

    while (this.isRunning) {
      try {
        await this.poll();
      } catch (error) {
        Logger.error("[Consumer] Poll error", error as Error);
        await new Promise(r => setTimeout(r, 5000)); // Cool down
      }
    }
  }

  public stop() {
    this.isRunning = false;
    Logger.info("[Consumer] Stopping distributed consumer loop");
  }

  private async initGroups() {
    for (const topic of Object.keys(this.handlers)) {
      const streamKey = `stream:${topic}`;
      try {
        // MKGROUP might fail if already exists, so we catch
        await (redis as any).xgroup("CREATE", streamKey, this.groupName, "$", "MKSTREAM");
      } catch (err: any) {
        if (!err.message.includes("BUSYGROUP")) {
          Logger.error(`[Consumer] Failed to create group for ${topic}`, err);
        }
      }
    }
  }

  private async poll() {
    for (const topic of Object.keys(this.handlers)) {
      const streamKey = `stream:${topic}`;
      const handler = this.handlers[topic];

      // Read from stream using consumer group
      // count: 5, block: 1000ms
      const results = await (redis as any).xreadgroup(
        "GROUP", this.groupName, this.consumerId,
        "COUNT", 5,
        "BLOCK", 1000,
        "STREAMS", streamKey, ">"
      );

      if (!results || results.length === 0) continue;

      for (const [stream, messages] of results) {
        for (const [id, fields] of messages) {
          try {
            const envelope: EventEnvelope = JSON.parse(fields.data);
            
            Logger.info(`[Consumer] Processing event ${envelope.id} from ${topic}`, { 
              streamId: id,
              correlationId: envelope.correlationId 
            });

            // Execute handler
            await handler(envelope);

            // Acknowledge message
            await redis.xack(streamKey, this.groupName, id);
            
          } catch (err) {
            Logger.error(`[Consumer] Failed to process message ${id} on ${topic}`, err as Error);
            
            // Try to parse envelope for retry logic
            try {
              const envelope: EventEnvelope = JSON.parse(fields.data);
              await enqueueRetry(envelope, err);
              // Acknowledge anyway so it doesn't block the stream, but retry logic handles it
              await redis.xack(streamKey, this.groupName, id);
            } catch {
              // Fatal parse error, just ack to clear poison pill
              await redis.xack(streamKey, this.groupName, id);
            }
          }
        }
      }
    }
  }
}

export const consumer = RedisStreamConsumer.getInstance();
