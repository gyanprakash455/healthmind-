import { createSupabaseServerClient } from "../../supabase/server";
import { EventEnvelope } from "./types";
import { Logger } from "../obs/logger";

import { AlertDelivery } from "../obs/alert-delivery";

/**
 * Dead Letter Queue Repository
 * Handles persistence of permanently failed events.
 */
export class DLQRepository {
  public static async persist(e: EventEnvelope, reason: string) {
    Logger.error(`[DLQ] Persisting failed event ${e.topic}`, undefined, { id: e.id, reason });
    
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("event_dlq").insert({
        id: e.id,
        envelope_json: e,
        reason: reason,
        failed_at: new Date().toISOString()
      });
    }

    // Phase 7: Terminal Failure Visibility
    await AlertDelivery.dispatch('critical', `TERMINAL_FAILURE: Event ${e.topic} exhausted retries`, {
      eventId: e.id,
      reason,
      tenantId: e.tenantId
    });
  }

  public static async list() {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.from("event_dlq").select("*").order("failed_at", { ascending: false });
      return data || [];
    }
    return [];
  }
}
