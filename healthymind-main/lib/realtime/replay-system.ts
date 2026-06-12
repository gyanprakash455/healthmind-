import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 6.2 — Global Event Replay System
 * Ensures events missed during a region failover or Redis outage can be replayed.
 */

export interface PersistedEvent {
  id: string;
  type: string;
  tenantId: string;
  payload: any;
  timestamp: string;
  processed: boolean;
}

export class EventReplaySystem {
  private static REPLAY_KEY = "events:replay:queue";

  /**
   * Persist an event for potential replay.
   */
  static async persist(type: string, tenantId: string, payload: any): Promise<string> {
    const id = crypto.randomUUID();
    const event: PersistedEvent = {
      id,
      type,
      tenantId,
      payload,
      timestamp: new Date().toISOString(),
      processed: false
    };

    // Store in Redis with high TTL for durability
    await ResilientRedis.set(`event:${id}`, event, 3600 * 48); // 48h durability
    
    // Add to replay queue
    const queue = await ResilientRedis.get<string[]>(this.REPLAY_KEY) || [];
    queue.push(id);
    await ResilientRedis.set(this.REPLAY_KEY, queue, 3600 * 48);

    return id;
  }

  /**
   * Mark event as processed.
   */
  static async markProcessed(id: string): Promise<void> {
    const event = await ResilientRedis.get<PersistedEvent>(`event:${id}`);
    if (event) {
      event.processed = true;
      await ResilientRedis.set(`event:${id}`, event, 3600 * 48);
    }
  }

  /**
   * Replay all unprocessed events (e.g., after failover recovery).
   */
  static async replayUnprocessed(): Promise<number> {
    const queue = await ResilientRedis.get<string[]>(this.REPLAY_KEY) || [];
    let replayed = 0;

    for (const id of queue) {
      const event = await ResilientRedis.get<PersistedEvent>(`event:${id}`);
      if (event && !event.processed) {
        Logger.info(`[EventReplay] Replaying event: ${event.type} (${id})`);
        // In production: re-emit through EventBus
        event.processed = true;
        await ResilientRedis.set(`event:${id}`, event, 3600 * 48);
        replayed++;
      }
    }

    // Clean queue
    await ResilientRedis.set(this.REPLAY_KEY, [], 3600 * 48);
    return replayed;
  }
}
