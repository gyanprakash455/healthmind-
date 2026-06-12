import { EmotionSignals } from "@/lib/domain/types/emotion";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface RiskAnalysis {
  score: number;
  level: RiskLevel;
  triggers: string[];
  recommendation: string;
}

/**
 * RiskEngine
 * Clinical-grade scoring system for student support triage.
 */
export class RiskEngine {
  /**
   * Computes a support risk score based on multi-dimensional signals.
   * Logic: Weighted average of current mood, stress, and historical volatility.
   */
  public static analyze(signals: EmotionSignals, history: any[] = []): RiskAnalysis {
    // Base score calculation (lower is better, higher is more risk)
    // Here we invert mood (low mood = high risk) and keep stress as is.
    let score = ((100 - signals.mood) * 0.5) + (signals.stress * 0.5);
    
    // Add volatility factor from history if available
    if (history.length > 5) {
      const recent = history.slice(0, 5).map(h => h.mood);
      const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const variance = recent.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / recent.length;
      if (variance > 25) score += 15; // High volatility penalty
    }

    let level: RiskLevel = "LOW";
    if (score > 85) level = "CRITICAL";
    else if (score > 70) level = "HIGH";
    else if (score > 45) level = "MEDIUM";

    const triggers = [];
    if (signals.stress > 80) triggers.push("Extreme Stress Signal");
    if (signals.mood < 30) triggers.push("Depressive Mood Signal");
    if (score > 70 && history.length > 0 && history[0].mood > signals.mood + 40) {
      triggers.push("Rapid Mood Devaluation");
    }

    return {
      score: Math.min(100, Math.max(0, score)),
      level,
      triggers,
      recommendation: this.getRecommendation(level),
    };
  }

  private static getRecommendation(level: RiskLevel): string {
    switch (level) {
      case "CRITICAL": return "Immediate Intervention: Notify Crisis Team and Assigned Counselor.";
      case "HIGH": return "Priority Triage: Counselor review required within 4 hours.";
      case "MEDIUM": return "Active Monitoring: Suggest check-in session or peer support.";
      case "LOW": return "Routine Maintenance: Continue with standard wellness tools.";
      default: return "No recommendation available.";
    }
  }
}
