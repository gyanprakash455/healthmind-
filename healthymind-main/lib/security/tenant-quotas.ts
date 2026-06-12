import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";
import { env } from "@/lib/env";

/**
 * Tenant Quotas System
 * Enforces per-tenant limits on seats, API usage, and storage.
 */

export interface TenantQuota {
  maxSeats: number;
  maxAPICallsPerMonth: number;
  maxStorageMB: number;
  maxAITokensPerMonth: number;
}

const PLAN_QUOTAS: Record<string, TenantQuota> = {
  free: { maxSeats: 5, maxAPICallsPerMonth: 1_000, maxStorageMB: 100, maxAITokensPerMonth: 10_000 },
  starter: { maxSeats: 25, maxAPICallsPerMonth: 10_000, maxStorageMB: 1_000, maxAITokensPerMonth: 100_000 },
  professional: { maxSeats: 100, maxAPICallsPerMonth: 50_000, maxStorageMB: 5_000, maxAITokensPerMonth: 500_000 },
  enterprise: { maxSeats: env.QUOTA_ENTERPRISE_SEATS, maxAPICallsPerMonth: 500_000, maxStorageMB: 50_000, maxAITokensPerMonth: 5_000_000 },
};

export class TenantQuotaManager {
  /**
   * Get quota for a plan.
   */
  static getQuota(plan: string): TenantQuota {
    return PLAN_QUOTAS[plan] || PLAN_QUOTAS.free;
  }

  /**
   * Check if a tenant has exceeded seats.
   */
  static async checkSeatLimit(tenantId: string, currentSeats: number, plan: string): Promise<{ allowed: boolean; limit: number }> {
    const quota = this.getQuota(plan);
    const allowed = currentSeats < quota.maxSeats;
    if (!allowed) {
      Logger.warn(`[TenantQuota] Tenant ${tenantId} exceeded seat limit: ${currentSeats}/${quota.maxSeats}`);
    }
    return { allowed, limit: quota.maxSeats };
  }

  /**
   * Check API call quota.
   */
  static async checkAPIQuota(tenantId: string, plan: string): Promise<{ allowed: boolean; current: number; limit: number }> {
    const quota = this.getQuota(plan);
    const period = new Date().toISOString().slice(0, 7);
    const key = `usage:${tenantId}:api_calls:${period}`;
    const current = (await RedisCache.get<number>(key)) || 0;

    return { allowed: current < quota.maxAPICallsPerMonth, current, limit: quota.maxAPICallsPerMonth };
  }

  /**
   * Increment API call counter.
   */
  static async trackAPICall(tenantId: string): Promise<void> {
    const period = new Date().toISOString().slice(0, 7);
    const key = `usage:${tenantId}:api_calls:${period}`;
    const current = (await RedisCache.get<number>(key)) || 0;
    await RedisCache.set(key, current + 1, 86400 * 35);
  }

  /**
   * Check AI token quota.
   */
  static async checkAIQuota(tenantId: string, plan: string): Promise<{ allowed: boolean; current: number; limit: number }> {
    const quota = this.getQuota(plan);
    const period = new Date().toISOString().slice(0, 7);
    const key = `usage:${tenantId}:ai_tokens:${period}`;
    const current = (await RedisCache.get<number>(key)) || 0;

    return { allowed: current < quota.maxAITokensPerMonth, current, limit: quota.maxAITokensPerMonth };
  }
}
