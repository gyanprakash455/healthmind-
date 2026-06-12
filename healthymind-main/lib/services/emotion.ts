import { createSupabaseServerClient } from "@/lib/supabase/server";
import { buildSnapshot, computeTrend } from "@/lib/emotion/score";
import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { 
  predictBurnout, 
  computeVolatility, 
  detectMotivationDecline, 
  computeRecoveryScore, 
  computePredictionConfidence,
  build30DayTimeline 
} from "@/lib/emotion/analytics";
import { generateNudges, getCopingRecommendations } from "@/lib/emotion/nudges";
import type { EmotionSnapshot } from "@/lib/domain/types/emotion";

export interface EmotionDashboardData {
  ok: boolean;
  snapshot: EmotionSnapshot;
  analytics: any;
  needs_checkin: boolean;
}

/**
 * EmotionService
 * High-performance server-side logic for emotion intelligence.
 * Decoupled from HTTP context for use in SSR, Route Handlers, and Background Jobs.
 */
export class EmotionService {
  public static async getDashboardSnapshot(userId: string): Promise<EmotionDashboardData> {
    const cacheKey = `emotion:snapshot:${userId}`;
    
    return ResilientRedis.getOrSet(cacheKey, async () => {
      const supabase = await createSupabaseServerClient();
      
      // Fallback snapshot
      const fallback = buildSnapshot(
        { mood: 65, stress: 35, motivation: 60, energy: 55 },
        2
      );

      if (!supabase) return { ok: true, snapshot: fallback, analytics: null, needs_checkin: true };

    const { data: latest } = await supabase
      .from("emotion_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!latest) return { ok: true, snapshot: fallback, analytics: null, needs_checkin: true };

    // Compute trend
    const d14 = new Date(Date.now() - 14 * 86400000).toISOString();
    const d7 = new Date(Date.now() - 7 * 86400000).toISOString();
    const { data: history } = await supabase
      .from("emotion_logs")
      .select("score, created_at")
      .eq("user_id", userId)
      .gte("created_at", d14)
      .order("created_at", { ascending: true });

    let trend = 0;
    if (history?.length) {
      const recent = history.filter((h: any) => h.created_at >= d7).map((h: any) => h.score);
      const prev = history.filter((h: any) => h.created_at < d7).map((h: any) => h.score);
      trend = computeTrend(recent, prev);
    }

    const snapshot = buildSnapshot(
      {
        mood: latest.mood,
        stress: latest.stress,
        motivation: latest.motivation,
        energy: latest.energy,
        sleep: latest.sleep ?? undefined,
        sentiment: latest.sentiment ?? undefined,
        engagement: latest.engagement ?? undefined,
        goal_score: latest.goal_score ?? undefined,
      },
      trend
    );

    // Feature 5-10: Advanced Analytics
    const { data: fullHistory } = await supabase
      .from("emotion_logs")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    const analytics = fullHistory ? {
      burnout: predictBurnout(fullHistory),
      volatility: computeVolatility(fullHistory),
      motivation: detectMotivationDecline(fullHistory),
      recovery: computeRecoveryScore(fullHistory),
      confidence: computePredictionConfidence(fullHistory),
      timeline: build30DayTimeline(fullHistory),
      nudges: generateNudges(fullHistory),
      recommendations: getCopingRecommendations(
        snapshot.score,
        latest.stress,
        latest.energy,
        latest.motivation,
        snapshot.trend,
        (latest.factors as any)?.flags || []
      ),
    } : null;

    // Check last log time for checkin prompt
    const hoursSinceLastLog =
      (Date.now() - new Date(latest.created_at).getTime()) / 3600000;

    return {
      ok: true,
      snapshot: {
        ...snapshot,
        confidence: analytics?.confidence ?? snapshot.confidence,
      },
      analytics,
      needs_checkin: hoursSinceLastLog > 20,
    };
  }, 300);
  }

  public static async processCheckin(userId: string, signals: any) {
    const supabase = await createSupabaseServerClient();
    const snapshot = buildSnapshot(signals, 0);

    let log = null;
    if (supabase) {
      const { data, error } = await supabase
        .from("emotion_logs")
        .insert({
          user_id: userId,
          tenant_id: signals.tenant_id ?? "00000000-0000-0000-0000-000000000000",
          mood: signals.mood,
          stress: signals.stress,
          motivation: signals.motivation,
          energy: signals.energy,
          sleep: signals.sleep ?? null,
          score: snapshot.score,
          confidence: snapshot.confidence,
          risk: snapshot.risk,
          label: snapshot.label,
          factors: snapshot.factors,
        })
        .select("*")
        .maybeSingle();

      if (error) {
        // Convert Supabase error objects (plain objects) to proper Error instances
        // so they don't cause `Error: [object Object]` crashes upstream.
        const msg = error.message || JSON.stringify(error);
        console.error("[EmotionService] DB insert failed:", msg, error.code);
        // Non-fatal: return snapshot without persisting if table is unavailable
        // (e.g. PGRST205 schema cache miss during migrations)
      } else {
        log = data;
      }
    }

    const escalation = snapshot.risk === "CRITICAL" ? {
      required: true,
      reason: "High risk identified in check-in.",
      recommendedAction: "Immediate counselor review."
    } : null;

    return { checkin: { snapshot, log }, escalation };
  }
}
