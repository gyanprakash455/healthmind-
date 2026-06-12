import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuditService } from "./audit.service";
import { eventBus } from "../events/event-bus";

export type InterventionType = "SESSION" | "PEER_SUPPORT" | "RESOURCES" | "ESCALATION";

/**
 * InterventionService
 * Manages the "ACT" layer of the wellness pipeline.
 */
export class InterventionService {
  /**
   * Assigns an intervention to a student based on an alert.
   */
  /**
   * Assigns an intervention to a student based on an alert.
   * Can be triggered by a counselor or automatically by the risk engine.
   */
  public static async assignIntervention(
    studentId: string,
    options: {
      type: InterventionType | "automated_risk_review";
      notes: string;
      counselorId?: string;
      alertId?: string;
      priority?: "low" | "medium" | "high";
    }
  ) {
    const supabase = await createSupabaseServerClient();
    const { type, notes, counselorId = "system", alertId } = options;
    
    if (supabase) {
      // 1. Update Alert Status (if alertId provided)
      if (alertId) {
        await supabase
          .from("emotion_alerts")
          .update({ 
            status: "in_progress", 
            ack_by: counselorId, 
            ack_at: new Date().toISOString() 
          })
          .eq("id", alertId);
      }

      // 2. Create Intervention Record
      await supabase
        .from("wellness_interventions")
        .insert({
          student_id: studentId,
          counselor_id: counselorId,
          type: type === "automated_risk_review" ? "ESCALATION" : type,
          notes,
          status: "active"
        });
    }

    // 3. Log the Action
    await AuditService.log({
      userId: counselorId,
      tenantId: "university-tenant-1",
      action: "INTERVENTION_ASSIGNED",
      description: `Assigned ${type} to student ${studentId}`,
      metadata: { alertId, type, notes }
    });

    eventBus.emit("intervention:assigned", { studentId, type });

    return { success: true };
  }
}
