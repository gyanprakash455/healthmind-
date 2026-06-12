import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";

/**
 * Usage-Based Billing Tracker
 * Tracks AI and API usage per tenant for future metered billing.
 */

export type UsageType = "ai_tokens" | "api_calls" | "storage_mb" | "active_users";

export interface UsageRecord {
  tenantId: string;
  type: UsageType;
  count: number;
  period: string; // YYYY-MM format
  updatedAt: string;
}

export class UsageTracker {
  /**
   * Increment usage counter for a tenant.
   */
  static async increment(tenantId: string, type: UsageType, amount: number = 1): Promise<void> {
    const period = new Date().toISOString().slice(0, 7);
    const key = `usage:${tenantId}:${type}:${period}`;

    const current = (await RedisCache.get<number>(key)) || 0;
    await RedisCache.set(key, current + amount, 86400 * 35); // ~35 days TTL

    Logger.info(`[UsageTracker] ${tenantId} ${type}: +${amount} (total: ${current + amount})`);
  }

  /**
   * Get current usage for a tenant.
   */
  static async getUsage(tenantId: string, type: UsageType, period?: string): Promise<number> {
    const p = period || new Date().toISOString().slice(0, 7);
    const key = `usage:${tenantId}:${type}:${p}`;
    return (await RedisCache.get<number>(key)) || 0;
  }

  /**
   * Get all usage types for a tenant.
   */
  static async getTenantSummary(tenantId: string): Promise<Record<UsageType, number>> {
    const period = new Date().toISOString().slice(0, 7);
    const types: UsageType[] = ["ai_tokens", "api_calls", "storage_mb", "active_users"];
    const summary: Record<string, number> = {};

    for (const type of types) {
      summary[type] = await this.getUsage(tenantId, type, period);
    }

    return summary as Record<UsageType, number>;
  }

  /**
   * Check if tenant has exceeded a usage limit.
   */
  static async checkLimit(tenantId: string, type: UsageType, limit: number): Promise<{ exceeded: boolean; current: number; limit: number }> {
    const current = await this.getUsage(tenantId, type);
    return { exceeded: current >= limit, current, limit };
  }
}
