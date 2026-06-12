import { EventBus } from "../event-bus";
import { EventEnvelope, EventHandler } from "../types";
import { Logger } from "../../obs/logger";
import { RealTimeServer } from "../../realtime/server";
import { createSupabaseServerClient } from "../../../supabase/server";
import { EventIdempotency } from "../idempotency";

/**
 * Alert Handler
 * Processes risk evaluations and creates system-level alerts.
 */
export const handleAlertCreation: EventHandler = async (e: EventEnvelope) => {
  if (await EventIdempotency.checkAndMark(e.id, "handleAlertCreation")) return;

  try {
    const { score, level } = e.payload;
    
    if (level === "HIGH" || level === "MEDIUM") {
      Logger.warn(`[AlertHandler] High risk detected for user ${e.userId}`, { score, level });

      const supabase = await createSupabaseServerClient();
      if (supabase) {
        // Get user's institution for tenant scoping
        const { data: profile } = await supabase
          .from("profiles")
          .select("institution_id")
          .eq("id", e.userId)
          .single();

        const tenantId = profile?.institution_id || "00000000-0000-0000-0000-000000000000";

        // Persist alert
        const { data: alert, error } = await supabase.from("emotion_alerts").insert({
          user_id: e.userId,
          tenant_id: tenantId,
          severity: level === "HIGH" ? "CRITICAL" : "WARNING",
          vector: e.topic,
          reason: `Automated risk evaluation score: ${score}`,
          metadata: { correlationId: e.correlationId, sourceEvent: e.id }
        }).select().single();

        if (!error && alert) {
          // Broadcast to Real-Time
          RealTimeServer.broadcastToCounselors(tenantId, "alert.created", alert);

          // Publish to EventBus for further processing (Durable & Distributed)
          await EventBus.publish("alert.created", alert);
        }
      }
    }
    await EventIdempotency.resolve(e.id, "handleAlertCreation");
  } catch (err: any) {
    Logger.error(`[AlertHandler] Failed to process event ${e.id}`, err);
    await EventIdempotency.rollback(e.id, "handleAlertCreation");
    throw err;
  }
};
