import { createSupabaseServerClient } from "@/lib/supabase/server";
import { 
  EmotionCheckin, 
  EmotionSignals, 
  type EmotionLog 
} from "@/lib/domain/types/emotion";
import { TenantContext } from "@/lib/security/tenant-context";
import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 7 — Enterprise Emotion Repository
 * Hardened database access with automatic cache invalidation and tenant isolation.
 */

export class EmotionRepository {
  public static async saveCheckin(checkin: EmotionCheckin): Promise<void> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    
    const { error } = await supabase.from("emotion_logs").insert({
      user_id: checkin.userId,
      tenant_id: checkin.tenantId,
      ...checkin.signals,
      score: checkin.snapshot.score,
      confidence: checkin.snapshot.confidence,
      label: checkin.snapshot.label,
      risk: checkin.snapshot.risk,
      factors: checkin.snapshot.factors,
    });

    if (error) throw error;

    // PHASE 7 — Data Consistency Hardening
    // Invalidate the dashboard cache so the student sees immediate updates
    const cacheKey = `emotion:snapshot:${checkin.userId}`;
    await ResilientRedis.delete(cacheKey).catch(err => {
      Logger.warn(`[EmotionRepo] Failed to invalidate cache for ${checkin.userId}`, { err });
    });
  }

  public static async getHistory(userId: string, days: number = 14): Promise<EmotionLog[]> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    const date = new Date(Date.now() - days * 86400000).toISOString();

    const { data, error } = await supabase
      .from("emotion_logs")
      .select("*")
      .eq("user_id", userId)
      .gte("created_at", date)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  }

  public static async createAlert(userId: string, tenantId: string, alert: { severity: string, reason: string }): Promise<void> {
    TenantContext.assert();
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client failed to initialize");
    const { error } = await supabase.from("emotion_alerts").insert({
      user_id: userId,
      tenant_id: tenantId,
      severity: alert.severity,
      vector: "escalation_engine",
      reason: alert.reason,
    });

    if (error) throw error;
  }
}
