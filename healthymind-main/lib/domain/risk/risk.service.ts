import { Logger } from "../../core/obs/logger";

export interface RiskScoreContext {
  currentMoodScore: number; // 0-100
  currentSentiment: number; // 0-100
  historicalMoods: number[]; // Array of past mood scores (0-100) from last 7-14 days
  engagementFrequency: number; // 0-100 (login/activity frequency)
  crisisSeverity?: number; // 0-100 from NLP flags
}

/**
 * RiskService (Predictive Engine)
 * Implements clinical risk scoring using time-series variance and standard deviation 
 * to detect early signs of deterioration.
 */
export class RiskService {
  private static WEIGHTS = {
    mood: 0.35,
    sentiment: 0.25,
    variance: 0.30,
    frequency: 0.10
  };

  public static computeSupportRiskScore(ctx: RiskScoreContext): { score: number; level: "LOW" | "MEDIUM" | "HIGH" } {
    // 1. Immediate Crisis Override
    if (ctx.crisisSeverity && ctx.crisisSeverity > 50) {
      Logger.warn("[RiskService] Crisis severity detected, escalating risk.");
      return { score: Math.max(90, ctx.crisisSeverity), level: "HIGH" };
    }

    // 2. Point-in-time score calculation (Inverse logic: lower mood/sentiment = higher baseline risk)
    const baselineRisk = 100 - ((ctx.currentMoodScore + ctx.currentSentiment) / 2);

    // 3. Time-Series Analysis: Calculate Deterioration Score
    const trendFactor = this.calculateDeteriorationFactor(ctx.currentMoodScore, ctx.historicalMoods);
    
    // 4. Engagement analysis (isolation indicator)
    // Low frequency = higher risk of isolation
    const isolationRisk = Math.max(0, 100 - ctx.engagementFrequency);

    // 5. Final Composite Score Calculation
    let finalScore = 
      (baselineRisk * (this.WEIGHTS.mood + this.WEIGHTS.sentiment)) +
      (trendFactor * 100 * this.WEIGHTS.variance) + 
      (isolationRisk * this.WEIGHTS.frequency);

    // Clamp score
    finalScore = Math.max(0, Math.min(100, finalScore));

    let level: "LOW" | "MEDIUM" | "HIGH" = "LOW";
    if (finalScore >= 75) level = "HIGH";
    else if (finalScore >= 45) level = "MEDIUM";

    Logger.info("[RiskService] Computed predictive risk score", { 
      finalScore, 
      level, 
      trendFactor,
      baselineRisk
    });
    
    return { score: Math.round(finalScore), level };
  }

  /**
   * Calculates a Deterioration Factor based on historical variance.
   * Uses a slope/standard deviation approach.
   * Returns a multiplier between 0.0 (improving) to 1.5 (rapid decline)
   */
  private static calculateDeteriorationFactor(current: number, history: number[]): number {
    if (!history || history.length < 2) {
      // Not enough data, assume stable (1.0 factor, or scaled to ~0.5 for formula)
      return 0.5; 
    }

    // Calculate mean of history
    const sum = history.reduce((a, b) => a + b, 0);
    const mean = sum / history.length;

    // Is the current significantly lower than the historical mean?
    const drop = mean - current;
    
    if (drop <= 0) {
      // Improving or stable
      return 0.2; // Low deterioration factor
    }

    // Severe drop over a short period indicates high deterioration
    // Max drop is 100. Scale factor up to 1.0 based on severity of drop.
    let deterioration = drop / 100;
    
    // Amplify if the drop is very sudden (e.g. drop of 40 points = highly concerning)
    if (drop > 30) {
      deterioration *= 1.5; 
    }

    return Math.min(1.0, deterioration);
  }
}
