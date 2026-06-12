import { Logger } from "@/lib/logger";
import { eventBus } from "../events/event-bus";
import { EVENT_TYPES } from "../events/event-types";
import { AuditService } from "./audit.service";
import { AIAnalyzer } from "@/lib/ai/analyzer";
import { RiskEngine } from "./risk-engine";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type IngestionSource = "mood" | "journal" | "chat" | "behavior";

export interface IngestionEvent {
  userId: string;
  tenantId: string;
  source: IngestionSource;
  content?: string;
  metadata?: any;
  timestamp: string;
}

/**
 * IngestionService
 * The central coordination layer for all incoming data signals.
 * Flow: VALIDATE → STORE → PROCESS → UPDATE METRICS → EMIT EVENT
 */
export class IngestionService {
  
  public static async ingestEvent(event: IngestionEvent) {
    Logger.info(`[Ingestion] Processing ${event.source} for ${event.userId}`, { userId: event.userId, source: event.source });

    try {
      // 1. VALIDATE
      if (!event.userId || !event.source) throw new Error("Invalid event payload");

      // 2. STORE (Supabase fallback)
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        // Persist raw signal for audit/training
        await supabase.from("raw_ingestion_logs").insert({
          user_id: event.userId,
          source: event.source,
          payload: event,
        });
      }

      // 3. PROCESS (AI Semantic Analysis)
      let analysis = null;
      if (event.content) {
        analysis = await AIAnalyzer.analyze(event.content);
      }

      // 4. RISK EVALUATION
      const riskSignals = {
        mood: event.metadata?.score || (analysis?.sentiment ?? 50),
        stress: analysis?.stress ?? (event.metadata?.stress ?? 30),
        volatility: event.metadata?.volatility ?? 0
      };
      
      const riskAssessment = RiskEngine.analyze(riskSignals);
      
      // AI Crisis Detection Override
      if (analysis?.crisis) {
        riskAssessment.level = "CRITICAL";
        riskAssessment.triggers.push("AI_CRISIS_DETECTED");
      }

      // 5. UPDATE METRICS (Internal/Event-driven)
      eventBus.emit(EVENT_TYPES.ANALYTICS.LOGGED, {
        userId: event.userId,
        source: event.source,
        risk: riskAssessment.level
      });

      // 6. EMIT EVENTS
      eventBus.emit(EVENT_TYPES.RISK.EVALUATED, {
        userId: event.userId,
        risk: riskAssessment,
        source: event.source
      });

      // 7. TRIGGER ALERTS
      if (riskAssessment.level === "HIGH" || riskAssessment.level === "CRITICAL") {
        eventBus.emit(EVENT_TYPES.ALERT.CREATED, {
          userId: event.userId,
          tenantId: event.tenantId,
          severity: riskAssessment.level,
          vector: event.source,
          reason: riskAssessment.triggers.join(", ")
        });
      }

      return {
        success: true,
        risk: riskAssessment,
        analysis
      };

    } catch (error) {
      Logger.error("[Ingestion] Critical failure:", error, { userId: event.userId, tenantId: event.tenantId });
      await AuditService.log({
        userId: event.userId,
        tenantId: event.tenantId,
        action: "INGESTION_FAILURE",
        description: `Failed to process ${event.source}`
      });
      throw error;
    }
  }
}
