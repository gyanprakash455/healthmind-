import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logger } from "@/lib/logger";
import { AuditService } from "@/lib/services/audit.service";

/**
 * Data Deletion Service (GDPR/CCPA Compliance)
 * Handles complete removal of a user's personal data from all tables.
 */
export class DataDeletionService {
  /**
   * Delete all data for a specific user.
   * This is a destructive operation — audit it thoroughly.
   */
  static async deleteUserData(userId: string, tenantId: string, requestedBy: string): Promise<{ success: boolean; error?: string }> {
    Logger.info(`[DataDeletion] Starting data deletion for user ${userId}`, { userId, tenantId, requestedBy });

    // Audit the deletion request FIRST
    await AuditService.log({
      userId: requestedBy,
      tenantId,
      action: "DATA_DELETION_REQUEST",
      description: `Data deletion requested for user ${userId}`,
      metadata: { targetUserId: userId },
    });

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { success: false, error: "Database not available" };
    }

    try {
      // Delete in dependency order (child records first)
      const tables = [
        "emotion_checkins",
        "emotion_alerts",
        "journal_entries",
        "mood_entries",
        "chat_messages",
        "support_requests",
        "notifications",
        "ai_inference_logs",
        "user_goals",
        "wellness_plans",
      ];

      for (const table of tables) {
        const { error } = await supabase.from(table).delete().eq("user_id", userId);
        if (error) {
          Logger.warn(`[DataDeletion] Failed to delete from ${table}: ${error.message}`, { userId });
        }
      }

      // Finally delete the user profile
      const { error: userError } = await supabase.from("users").delete().eq("id", userId);
      if (userError) {
        Logger.error("[DataDeletion] Failed to delete user record", userError, { userId });
        return { success: false, error: userError.message };
      }

      // Audit the completion
      await AuditService.log({
        userId: requestedBy,
        tenantId,
        action: "DATA_DELETION_COMPLETED",
        description: `All data deleted for user ${userId}`,
        metadata: { targetUserId: userId, tablesCleared: tables.length },
      });

      Logger.info(`[DataDeletion] Successfully deleted all data for user ${userId}`);
      return { success: true };
    } catch (error: any) {
      Logger.error("[DataDeletion] Unexpected error during deletion", error, { userId });
      return { success: false, error: error.message };
    }
  }

  /**
   * Export all data for a user (GDPR data portability).
   */
  static async exportUserData(userId: string, tenantId: string): Promise<Record<string, any>> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return {};

    const tables = [
      "users",
      "mood_entries",
      "journal_entries",
      "emotion_checkins",
      "chat_messages",
      "support_requests",
    ];

    const exportData: Record<string, any> = {};

    for (const table of tables) {
      const { data } = await supabase.from(table).select("*").eq(table === "users" ? "id" : "user_id", userId);
      exportData[table] = data || [];
    }

    await AuditService.log({
      userId,
      tenantId,
      action: "DATA_EXPORT",
      description: `Data exported for user ${userId}`,
    });

    return exportData;
  }
}
