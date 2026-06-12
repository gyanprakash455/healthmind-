import { Logger } from "@/lib/logger";
import type { AIAnalysisResult } from "./analyzer";

export enum AIFailureTier {
  LATENCY_DEGRADED = 'latency_degraded',
  PARTIAL_OUTAGE = 'partial_outage',
  TOTAL_OUTAGE = 'total_outage',
  SAFETY_REJECTION = 'safety_rejection'
}

/**
 * Safe Fallback Responses when AI inference fails entirely.
 * These are pre-baked safe defaults that avoid giving harmful outputs.
 */
export class AIFallback {
  /**
   * Returns a safe fallback for emotion analysis.
   */
  static emotionAnalysis(): AIAnalysisResult {
    Logger.warn("[AIFallback] Returning safe default for emotion analysis");
    return {
      sentiment: 50,
      stress: 50,
      crisis: false,
      topics: ["General"],
    };
  }

  /**
   * Returns a safe fallback for chat responses.
   */
  static chatResponse(): string {
    Logger.warn("[AIFallback] Returning safe default for chat response");
    return "I'm currently experiencing a brief technical issue. Your wellbeing matters — please don't hesitate to reach out to your campus counseling services or text/call a crisis helpline if you need immediate support. I'll be back online shortly.";
  }

  /**
   * Returns a safe fallback for recommendations.
   */
  static recommendations(): string[] {
    return [
      "Take a few minutes for deep breathing exercises.",
      "Consider reaching out to a campus counselor for a check-in.",
      "Try writing in your journal about how you're feeling today.",
    ];
  }
  /**
   * Returns a safe fallback based on failure tier.
   */
  static getFallback(tier: AIFailureTier): any {
    Logger.warn(`[AIFallback] Triggering tier ${tier} fallback`);
    return {
      level: "STABLE",
      sentiment: 50,
      stress: 50,
      crisis: false
    };
  }

  /**
   * Returns a safe fallback based on failure tier (legacy/contextual).
   */
  static getFallbackForTier(tier: AIFailureTier, context: string): any {
    Logger.warn(`[AIFallback] Triggering tier ${tier} fallback for ${context}`);
    
    switch (tier) {
      case AIFailureTier.LATENCY_DEGRADED:
        return this.getLightweightResponse(context);
      case AIFailureTier.PARTIAL_OUTAGE:
        return this.getCrossProviderResponse(context);
      case AIFailureTier.SAFETY_REJECTION:
        return "I cannot fulfill this request due to safety guidelines. If you are in distress, please contact emergency services.";
      case AIFailureTier.TOTAL_OUTAGE:
      default:
        return this.chatResponse();
    }
  }

  private static getLightweightResponse(context: string) {
    return "I'm running in low-latency mode. Responses may be simpler than usual.";
  }

  private static getCrossProviderResponse(context: string) {
    return "Switching to secondary engine for continuity.";
  }
}
