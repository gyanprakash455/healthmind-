import { EventBus } from "../event-bus";
import { EventEnvelope } from "../types";
import { RiskService, RiskScoreContext } from "../../../domain/risk/risk.service";
import { Logger } from "../../obs/logger";
import { createSupabaseServerClient } from "../../../supabase/server";
import { EventIdempotency } from "../idempotency";

type MoodSignal = {
  mood: number;
};

/**
 * Risk Evaluation Handler
 * Listens for new signals and triggers risk analysis.
 */
export async function handleRiskEvaluation(e: EventEnvelope) {
  if (await EventIdempotency.checkAndMark(e.id, "handleRiskEvaluation")) return;

  try {
    Logger.info(`[Handler] Evaluating risk for ${e.topic}`, { correlationId: e.correlationId });

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    Logger.error("[Handler] Supabase not initialized for risk evaluation");
    return;
  }

  // 1. Fetch historical mood entries for the last 14 days
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data: recentMoods } = await supabase
    .from("mood_entries")
    .select("mood")
    .eq("user_id", e.userId)
    .gte("created_at", fourteenDaysAgo)
    .order("created_at", { ascending: false });

  // Map 1-5 scale to 0-100 scale for consistency
  const moodSignals: MoodSignal[] = recentMoods ?? [];
  const historicalMoods = moodSignals.map((moodSignal) => (moodSignal.mood / 5) * 100);
  const currentMoodScore = e.payload.score || (historicalMoods.length > 0 ? historicalMoods[0] : 70);

  // 2. Fetch engagement frequency (how many events in last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { count: engagementCount } = await supabase
    .from("analytics_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", e.userId)
    .gte("created_at", sevenDaysAgo);

  // Normalize frequency: assuming 14 interactions/week is 100% engagement
  const frequency = Math.min(100, ((engagementCount || 0) / 14) * 100);

  // 3. Prepare predictive context
  const ctx: RiskScoreContext = {
    currentMoodScore,
    currentSentiment: e.payload.sentiment || 50,
    historicalMoods,
    engagementFrequency: frequency,
    crisisSeverity: e.payload.crisisSeverity || 0
  };

  // 4. Compute Predictive Risk
  const assessment = RiskService.computeSupportRiskScore(ctx);

  // 5. Emit Risk Evaluated Event (Durable & Distributed)
  await EventBus.publish("risk.evaluated", assessment);

    // 6. Persistence
    await supabase.from("risk_assessments").insert({
      user_id: e.userId,
      score: assessment.score,
      level: assessment.level,
      correlation_id: e.correlationId,
      source: e.topic
    });

    await EventIdempotency.resolve(e.id, "handleRiskEvaluation");
  } catch (err: any) {
    Logger.error(`[Handler] Error in handleRiskEvaluation for event ${e.id}`, err);
    await EventIdempotency.rollback(e.id, "handleRiskEvaluation");
    throw err;
  }
}
