import { Logger } from "@/lib/logger";
import { eventBus } from "@/lib/events/event-bus";
import { EVENT_TYPES } from "@/lib/events/event-types";
import { AuditService } from "./audit.service";
import { AIAnalyzer } from "@/lib/ai/analyzer";
import { RiskEngine } from "./risk-engine";

export type IngestionSource = "mood" | "journal" | "chat" | "behavior";

export interface IngestionPayload {
  userId: string;
  tenantId: string;
  source: IngestionSource;
  content?: string;
  metadata?: any;
  timestamp: string;
}

/**
 * DataPipelineService
 * Production-grade ingestion layer for all wellness data signals.
 * Unified Flow: INPUT → VALIDATE → PROCESS → STORE → ANALYZE → TRIGGER
 */
export class DataPipelineService {
  
  /**
   * Primary entry point for all data ingestion
   */
  public static async ingest(payload: IngestionPayload) {
    Logger.info(`[Pipeline] Ingesting from ${payload.source} for user ${payload.userId}`, { userId: payload.userId, tenantId: payload.tenantId });

    try {
      // 1. VALIDATE (Simplified for now, could use Zod)
      if (!payload.userId || !payload.source) throw new Error("Invalid payload");

      // 2. PROCESS & ANALYZE (Semantic Analysis)
      let analysis = null;
      if (payload.content) {
        analysis = await AIAnalyzer.analyze(payload.content);
      }

      // 3. RISK SCORING
      const riskSignals = {
        mood: payload.metadata?.score || (analysis?.sentiment ?? 50),
        stress: analysis?.stress ?? (payload.metadata?.stress ?? 30),
        volatility: payload.metadata?.volatility ?? 0
      };
      
      const riskAssessment = RiskEngine.analyze(riskSignals);
      
      // Override risk if AI detects crisis
      if (analysis?.crisis) {
        riskAssessment.level = "CRITICAL";
        riskAssessment.triggers.push("CRITICAL: Crisis language detected via AI");
      }

      // 4. EMIT EVENTS (EDA)
      eventBus.emit(EVENT_TYPES.RISK.EVALUATED, {
        userId: payload.userId,
        risk: riskAssessment,
        source: payload.source
      });

      // 5. TRIGGER ACTIONS BASED ON RISK
      if (riskAssessment.level === "HIGH" || riskAssessment.level === "CRITICAL") {
        eventBus.emit(EVENT_TYPES.ALERT.CREATED, {
          userId: payload.userId,
          tenantId: payload.tenantId,
          severity: riskAssessment.level,
          vector: payload.source,
          reason: riskAssessment.triggers.join(", ")
        });

        // 6. AUDIT LOG (Compliance)
        await AuditService.log({
          userId: payload.userId,
          tenantId: payload.tenantId,
          action: "RISK_ALERT_TRIGGERED",
          description: `${riskAssessment.level} risk detected in ${payload.source}`,
          metadata: { risk: riskAssessment, analysis }
        });
      }

      return {
        success: true,
        riskLevel: riskAssessment.level,
        analysis: analysis
      };

    } catch (error) {
      Logger.error("[Pipeline] Ingestion failed:", error, { userId: payload.userId, tenantId: payload.tenantId });
      await AuditService.log({
        userId: payload.userId,
        tenantId: payload.tenantId,
        action: "INGESTION_ERROR",
        description: `Failed to ingest ${payload.source}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        metadata: { payload }
      });
      throw error;
    }
  }
}
