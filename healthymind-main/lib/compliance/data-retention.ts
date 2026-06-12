import { Logger } from "@/lib/logger";

/**
 * Data Retention Policy Manager
 * Defines per-tenant retention durations and auto-deletion schedules.
 */

export interface RetentionPolicy {
  dataType: string;
  retentionDays: number;
  autoDelete: boolean;
}

const DEFAULT_POLICIES: RetentionPolicy[] = [
  { dataType: "mood_entries", retentionDays: 730, autoDelete: true },      // 2 years
  { dataType: "journal_entries", retentionDays: 730, autoDelete: true },
  { dataType: "chat_messages", retentionDays: 365, autoDelete: true },     // 1 year
  { dataType: "emotion_checkins", retentionDays: 730, autoDelete: true },
  { dataType: "audit_logs", retentionDays: 2555, autoDelete: false },      // 7 years (compliance)
  { dataType: "ai_inference_logs", retentionDays: 180, autoDelete: true }, // 6 months
  { dataType: "notifications", retentionDays: 90, autoDelete: true },      // 3 months
];

export class DataRetention {
  /**
   * Get default policies.
   */
  static getDefaults(): RetentionPolicy[] {
    return [...DEFAULT_POLICIES];
  }

  /**
   * Run auto-deletion for all configured policies.
   * Call from a scheduled daily job.
   */
  static async runCleanup(tenantId?: string): Promise<{ table: string; deleted: number }[]> {
    const results: { table: string; deleted: number }[] = [];

    for (const policy of DEFAULT_POLICIES) {
      if (!policy.autoDelete) continue;

      const cutoffDate = new Date(Date.now() - policy.retentionDays * 24 * 60 * 60 * 1000);

      // In production:
      // const { count } = await db.delete(tables[policy.dataType])
      //   .where(and(
      //     lt(tables[policy.dataType].createdAt, cutoffDate),
      //     tenantId ? eq(tables[policy.dataType].tenantId, tenantId) : undefined
      //   ));

      Logger.info(`[DataRetention] Cleanup: ${policy.dataType} — delete records before ${cutoffDate.toISOString()}`);
      results.push({ table: policy.dataType, deleted: 0 }); // Placeholder
    }

    return results;
  }
}
