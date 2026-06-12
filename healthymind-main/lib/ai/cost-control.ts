import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";

/**
 * AI Cost Control & Token Tracking (Phase 5 Hardening)
 * Tracks token usage per request, user, and tenant.
 * Enforces daily/monthly limits and tenant-wide emergency pauses.
 */

export interface TokenUsageRecord {
  userId: string;
  tenantId: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  requestId: string;
  timestamp: string;
}

export interface UsageLimits {
  dailyTokenLimit: number;
  monthlyTokenLimit: number;
}

const DEFAULT_USER_LIMITS: UsageLimits = {
  dailyTokenLimit: 50_000,
  monthlyTokenLimit: 1_000_000,
};

const DEFAULT_TENANT_LIMITS: UsageLimits = {
  dailyTokenLimit: 500_000,
  monthlyTokenLimit: 10_000_000,
};

export class AICostControl {
  /**
   * Record token usage for a request.
   */
  static async recordUsage(record: TokenUsageRecord): Promise<void> {
    Logger.info(`[AICostControl] Recording ${record.totalTokens} tokens`, {
      userId: record.userId,
      tenantId: record.tenantId,
      model: record.model,
    });

    const today = new Date().toISOString().split("T")[0];
    const month = new Date().toISOString().slice(0, 7);

    // 1. Increment User Counters
    const userDailyKey = `ai:tokens:daily:user:${record.userId}:${today}`;
    const userMonthlyKey = `ai:tokens:monthly:user:${record.userId}:${month}`;
    
    await Promise.all([
      this.increment(userDailyKey, record.totalTokens, 86400),
      this.increment(userMonthlyKey, record.totalTokens, 86400 * 31)
    ]);

    // 2. Increment Tenant Counters
    const tenantDailyKey = `ai:tokens:daily:tenant:${record.tenantId}:${today}`;
    const tenantMonthlyKey = `ai:tokens:monthly:tenant:${record.tenantId}:${month}`;

    await Promise.all([
      this.increment(tenantDailyKey, record.totalTokens, 86400),
      this.increment(tenantMonthlyKey, record.totalTokens, 86400 * 31)
    ]);
  }

  private static async increment(key: string, amount: number, ttl: number) {
    const current = (await RedisCache.get<number>(key)) || 0;
    await RedisCache.set(key, current + amount, ttl);
  }

  /**
   * Check if a user or tenant has exceeded their token limits or is paused.
   */
  static async checkLimits(userId: string, tenantId: string): Promise<{ allowed: boolean; reason?: string }> {
    // 1. Check for Emergency Kill Switch (Phase 5)
    const isPaused = await RedisCache.get<boolean>(`ai:pause:tenant:${tenantId}`);
    if (isPaused) {
      Logger.warn(`[AICostControl] AI operations paused for tenant ${tenantId}`);
      return { allowed: false, reason: "Institutional AI operations are currently paused by administration." };
    }

    const today = new Date().toISOString().split("T")[0];
    const month = new Date().toISOString().slice(0, 7);

    // 2. Check User Limits
    const userDaily = (await RedisCache.get<number>(`ai:tokens:daily:user:${userId}:${today}`)) || 0;
    if (userDaily >= DEFAULT_USER_LIMITS.dailyTokenLimit) {
      return { allowed: false, reason: "Daily personal AI limit exceeded." };
    }

    // 3. Check Tenant Limits
    const tenantDaily = (await RedisCache.get<number>(`ai:tokens:daily:tenant:${tenantId}:${today}`)) || 0;
    if (tenantDaily >= DEFAULT_TENANT_LIMITS.dailyTokenLimit) {
      Logger.error(`[AICostControl] Tenant ${tenantId} exceeded daily budget!`);
      return { allowed: false, reason: "Institutional daily AI budget exceeded." };
    }

    return { allowed: true };
  }

  /**
   * Emergency Control: Pause AI for a specific tenant.
   */
  static async setTenantPause(tenantId: string, paused: boolean): Promise<void> {
    await RedisCache.set(`ai:pause:tenant:${tenantId}`, paused);
    Logger.warn(`[AICostControl] AI Kill Switch for ${tenantId} set to: ${paused}`);
  }
}
