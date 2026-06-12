import { Logger } from "@/lib/logger";
import { eventBus } from "../events/event-bus";
import { EVENT_TYPES } from "../events/event-types";
import { IngestionService } from "./ingestion";
import { NotificationService } from "./notifications";
import { InterventionService } from "./intervention.service";
import { AuditService } from "./audit.service";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * AppOrchestrator
 * The System Brain: Coordinates all modules and event flows.
 */
export class AppOrchestrator {
  private static instance: AppOrchestrator;

  private constructor() {
    this.setupSubscriptions();
    NotificationService.init();
  }

  public static getInstance(): AppOrchestrator {
    if (!AppOrchestrator.instance) {
      AppOrchestrator.instance = new AppOrchestrator();
    }
    return AppOrchestrator.instance;
  }

  private setupSubscriptions() {
    // 1. Alert Creation -> Intervention Assignment
    eventBus.on(EVENT_TYPES.ALERT.CREATED, async (alert: any) => {
      Logger.info(`[Orchestrator] Alert received. Assigning intervention for ${alert.userId}`, { userId: alert.userId, severity: alert.severity });
      await InterventionService.assignIntervention(alert.userId, {
        type: "automated_risk_review",
        priority: alert.severity === "CRITICAL" ? "high" : "medium",
        notes: `System triggered alert via ${alert.vector}: ${alert.reason}`,
        alertId: alert.id // Pass alert ID if available (optional)
      });
    });

    // 2. Risk Evaluated -> Compliance Logging
    eventBus.on(EVENT_TYPES.RISK.EVALUATED, async (data: any) => {
      if (data.risk.level === "HIGH" || data.risk.level === "CRITICAL") {
        await AuditService.log({
          userId: data.userId,
          tenantId: "system",
          action: "RISK_ESCALATION",
          description: `User risk escalated to ${data.risk.level} via ${data.source}`
        });
      }
    });
  }

  /**
   * Section #1: Onboarding Enforcement
   */
  public async completeOnboarding(userId: string, data: any) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase
        .from("profiles")
        .update({ profile_completed: true, institution_id: data.institutionId })
        .eq("id", userId);

      await supabase
        .from("user_baselines")
        .insert({
          user_id: userId,
          type: "PHQ-9",
          score: data.phq9,
          details: data.scores
        });
    }

    await AuditService.log({
      userId,
      tenantId: data.institutionId || "system",
      action: "PROFILE_COMPLETED",
      description: `Student completed onboarding with PHQ-9 score: ${data.phq9}`
    });
    
    eventBus.emit(EVENT_TYPES.USER.ONBOARDING_COMPLETED, { userId });
    return { success: true };
  }

  /**
   * Unified entry point for all wellness signals
   */
  public async processSignal(userId: string, tenantId: string, source: any, content?: string, metadata?: any) {
    return await IngestionService.ingestEvent({
      userId,
      tenantId,
      source,
      content,
      metadata,
      timestamp: new Date().toISOString()
    });
  }
}

export const orchestrator = AppOrchestrator.getInstance();
