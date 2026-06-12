import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logger } from "@/lib/logger";

/**
 * Product Feedback System
 * Allows users to submit qualitative feedback and report friction points directly from the UI.
 */
export class FeedbackSystem {
  static async submitFeedback(userId: string, tenantId: string, feedback: {
    score: number;       // 1-5
    comment: string;
    category: 'ux' | 'performance' | 'feature' | 'other';
    context?: any;      // Current page, state, etc.
  }) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    const { error } = await supabase.from("product_feedback").insert({
      user_id: userId,
      tenant_id: tenantId,
      ...feedback,
      created_at: new Date().toISOString()
    });

    if (error) {
      Logger.error("[FeedbackSystem] Failed to submit feedback", error);
    } else {
      Logger.info("[FeedbackSystem] Feedback submitted successfully");
    }
  }

  static async trackDropOff(userId: string, tenantId: string, step: string, reason?: string) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    await supabase.from("product_dropoff_logs").insert({
      user_id: userId,
      tenant_id: tenantId,
      step,
      reason,
      timestamp: new Date().toISOString()
    });
  }
}
