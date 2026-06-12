/**
 * Wellness profile score — Feature 17
 * Composite score from mood average, journal activity, and goal completion.
 */

interface ScoreInputs {
  moodAvg: number;       // 1-10
  journalCount7d: number;// entries last 7 days
  goalCompletionPct: number; // 0-100
  streakDays: number;
}

/**
 * Compute a wellness score from 0-100.
 * Weight: mood=40%, journal=25%, goals=25%, streak bonus=10%
 */
export function computeWellnessScore(inputs: ScoreInputs): number {
  const moodScore = (inputs.moodAvg / 10) * 40;
  const journalScore = Math.min(inputs.journalCount7d / 5, 1) * 25; // 5 entries/wk = max
  const goalScore = (inputs.goalCompletionPct / 100) * 25;
  const streakBonus = Math.min(inputs.streakDays / 7, 1) * 10;

  return Math.round(moodScore + journalScore + goalScore + streakBonus);
}

/**
 * Returns a label and color for a wellness score.
 */
export function scoreLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Thriving", color: "#10b981" };
  if (score >= 60) return { label: "Stable", color: "#3b82f6" };
  if (score >= 40) return { label: "Needs Attention", color: "#f59e0b" };
  return { label: "At Risk", color: "#ef4444" };
}
