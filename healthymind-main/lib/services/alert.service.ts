import { Logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { eventBus } from "@/lib/events/event-bus";
import { EVENT_TYPES } from "@/lib/events/event-types";

export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface AlertPayload {
  userId: string;
  tenantId: string;
  severity: AlertSeverity;
  vector: string; // e.g. "journal", "mood", "chat"
  reason: string;
}

/**
 * AlertService
 * Manages the creation and notification of clinical alerts.
 */
export class AlertService {
  public static async createAlert(payload: AlertPayload) {
    Logger.info(`[AlertService] Creating ${payload.severity} alert for ${payload.userId}`, { userId: payload.userId, severity: payload.severity, vector: payload.vector });

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase
        .from("emotion_alerts")
        .insert({
          user_id: payload.userId,
          tenant_id: payload.tenantId,
          severity: payload.severity,
          vector: payload.vector,
          reason: payload.reason,
          status: "open"
        });

      if (error) {
        Logger.error("[AlertService] Database error:", error, { userId: payload.userId, tenantId: payload.tenantId });
      }
    }

    // Emit event for real-time UI updates (Counselor Dashboard)
    eventBus.emit(EVENT_TYPES.EMOTION?.HIGH_RISK || "emotion:high_risk", payload);

    return { success: true };
  }
}
