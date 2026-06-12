import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EventEnvelope } from "./types";
import { EventBus } from "./event-bus";
import { Logger } from "../obs/logger";

/**
 * Transactional Outbox Pattern
 * Ensures that events are only published IF the database transaction commits successfully.
 * Events are first persisted to the 'event_outbox' table within the same transaction as the data change.
 */
export class OutboxService {
  /**
   * Persist an event to the outbox table.
   * MUST be called within the same transaction as the business logic.
   */
  static async enqueue(e: EventEnvelope, supabaseClient: any): Promise<void> {
    const { error } = await supabaseClient
      .from("event_outbox")
      .insert({
        event_id: e.id,
        topic: e.topic,
        tenant_id: e.tenantId,
        payload: e,
        status: "pending",
        created_at: new Date().toISOString()
      });

    if (error) {
      Logger.error(`[OutboxService] Failed to enqueue event ${e.id}`, error);
      throw error;
    }
  }
}

/**
 * Outbox Processor
 * Background process that polls the outbox and publishes events to the EventBus.
 */
export class OutboxProcessor {
  /**
   * Poll and process pending outbox events.
   */
  static async processPending(): Promise<void> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    const { data: events, error } = await supabase
      .from("event_outbox")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(20);

    if (error || !events || events.length === 0) return;

    Logger.info(`[OutboxProcessor] Processing ${events.length} pending events`);

    for (const record of events) {
      try {
        // Publish to EventBus
        await EventBus.publish(record.payload as EventEnvelope);
        
        // Mark as processed
        await supabase
          .from("event_outbox")
          .update({ 
            status: "processed", 
            processed_at: new Date().toISOString() 
          })
          .eq("id", record.id);
          
      } catch (err) {
        Logger.error(`[OutboxProcessor] Failed to process event record ${record.id}`, err as Error);
        
        // Update retry count or status
        await supabase
          .from("event_outbox")
          .update({ status: "failed", last_error: (err as Error).message })
          .eq("id", record.id);
      }
    }
  }
}
