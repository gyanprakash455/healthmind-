import { EventEnvelope, EventTopic, EventHandler } from "./types";
import { broker } from "./broker/redis-broker";
import { Logger } from "@/lib/logger";
import { TenantContext } from "@/lib/security/tenant-context";
import { getCorrelationId } from "@/lib/observability";

/**
 * EventBus
 * The production-grade distributed event system for MindCampus Core.
 * Replaces in-memory EventEmitter with persistent Redis Streams.
 */
export class EventBus {
  private static handlers: Record<string, EventHandler[]> = {};

  /**
   * Subscribe to a topic with a local handler.
   */
  public static subscribe(topic: EventTopic, handler: EventHandler) {
    if (!this.handlers[topic]) {
      this.handlers[topic] = [];
    }
    this.handlers[topic].push(handler);
    Logger.info(`[EventBus] Subscribed to ${topic}`);
  }

  /**
   * Publish an event to the distributed broker.
   * Supports both (topic, payload) and (envelope) signatures for backward compatibility.
   */
  public static async publish(topicOrEnvelope: EventTopic | EventEnvelope, payload?: any): Promise<void> {
    let envelope: EventEnvelope;

    if (typeof topicOrEnvelope === "string") {
      const session = TenantContext.getSession();
      const correlationId = getCorrelationId();

      envelope = {
        id: crypto.randomUUID(),
        topic: topicOrEnvelope,
        userId: session?.userId || payload?.userId || "system",
        tenantId: session?.tenantId || payload?.tenantId || "system",
        ts: Date.now(),
        correlationId: correlationId,
        payload: payload,
        version: "1.0",
        attempt: 1,
      };
    } else {
      envelope = topicOrEnvelope;
    }

    // Mandatory Tenant Isolation Check
    if (envelope.tenantId === "system" && envelope.topic.startsWith("user.")) {
      Logger.warn(`[EventBus] Potential isolation breach: System-level event for user topic ${envelope.topic}`);
    }

    try {
      await broker.publish(envelope);
      
      // In development, trigger local handlers to avoid needing a separate worker process
      if (process.env.NODE_ENV === "development") {
        this.triggerLocalHandlers(envelope);
      }
    } catch (error) {
      Logger.error(`[EventBus] Distributed publish failed for ${envelope.topic}`, error as Error);
      // Fallback: Trigger local handlers for Graceful Degradation
      this.triggerLocalHandlers(envelope);
    }
  }

  private static async triggerLocalHandlers(e: EventEnvelope) {
    const handlers = this.handlers[e.topic] || [];
    for (const handler of handlers) {
      try {
        await handler(e);
      } catch (err) {
        Logger.error(`[EventBus] Local handler failed for ${e.topic}`, err as Error);
      }
    }
  }
}
