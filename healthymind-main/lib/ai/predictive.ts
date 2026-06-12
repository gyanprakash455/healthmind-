/**
 * Predictive AI Engine (Deterministic Mock)
 * 
 * Generates high-value scores based on existing data signals.
 */

export interface PredictiveScores {
  dropout_risk: number;
  burnout_risk: number;
  placement_readiness: number;
  engagement_score: number;
}

export function generatePredictiveScores(data: {
  mood_avg: number;
  stress_avg: number;
  attendance_rate: number;
  goals_completed: number;
  planner_tasks_done: number;
  placement_quiz_score?: number;
}): PredictiveScores {
  // Deterministic dropout risk: High stress + low attendance + low mood
  const dropout_risk = Math.round(
    (100 - data.attendance_rate) * 0.5 + 
    (data.stress_avg) * 0.3 + 
    (100 - data.mood_avg) * 0.2
  );

  // Burnout risk: High stress + high goals (overworking) + declining mood
  const burnout_risk = Math.round(
    (data.stress_avg) * 0.6 + 
    (data.goals_completed > 10 ? 20 : 0) + 
    (100 - data.mood_avg) * 0.2
  );

  // Placement readiness: Quiz score + tasks done + goals
  const placement_readiness = Math.round(
    (data.placement_quiz_score || 0) * 0.5 + 
    (data.planner_tasks_done * 2) + 
    (data.goals_completed * 2)
  );

  // Engagement score: Log frequency + attendance + tasks
  const engagement_score = Math.round(
    (data.attendance_rate) * 0.4 + 
    (data.planner_tasks_done * 3) + 
    (data.mood_avg > 0 ? 30 : 0)
  );

  return {
    dropout_risk: Math.min(100, Math.max(0, dropout_risk)),
    burnout_risk: Math.min(100, Math.max(0, burnout_risk)),
    placement_readiness: Math.min(100, Math.max(0, placement_readiness)),
    engagement_score: Math.min(100, Math.max(0, engagement_score)),
  };
}
