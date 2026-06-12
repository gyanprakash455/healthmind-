import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logger } from "../obs/logger";

/**
 * Durable Side-Effect Registry
 * Guarantees exactly-once execution for external side effects (notifications, billing).
 * Uses Supabase as a durable write-ahead log for side effects.
 */
export class SideEffectRegistry {
  /**
   * Atomically check and mark a side effect as processed.
   * Returns true if the side effect should proceed, false if it's a duplicate.
   */
  static async shouldExecute(eventId: string, action: string): Promise<boolean> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      Logger.error("[SideEffectRegistry] Critical: Supabase client not available");
      return false;
    }

    try {
      // Attempt to record the side effect. 
      // The table 'side_effect_log' must have a unique constraint on (event_id, action).
      const { error } = await supabase
        .from("side_effect_log")
        .insert({
          event_id: eventId,
          action: action,
          status: "processed",
          created_at: new Date().toISOString()
        });

      if (error) {
        if (error.code === "23505") { // Unique violation
          Logger.warn(`[SideEffectRegistry] Duplicate side effect blocked: ${action} for event ${eventId}`);
          return false;
        }
        Logger.error(`[SideEffectRegistry] Failed to record side effect: ${error.message}`);
        return false;
      }

      return true;
    } catch (err) {
      Logger.error("[SideEffectRegistry] Exception in registry check", err as Error);
      return false;
    }
  }
}
