import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * Enterprise Rate Limiter
 * Implements per-user and per-tenant quotas with distributed safety via Redis.
 * Essential for abuse protection and resource governance.
 */
export class EnterpriseRateLimiter {
  private static readonly DEFAULT_USER_LIMIT = 100; // per minute
  private static readonly DEFAULT_TENANT_LIMIT = 5000; // per minute

  /**
   * Check if an action is allowed based on user and tenant quotas.
   */
  static async check(userId: string, tenantId: string): Promise<{ ok: boolean; reason?: string }> {
    const userKey = `rl:user:${userId}`;
    const tenantKey = `rl:tenant:${tenantId}`;

    try {
      // 1. User-level rate limiting
      const userCount = (await ResilientRedis.get<number>(userKey)) || 0;
      if (userCount >= this.DEFAULT_USER_LIMIT) {
        Logger.warn(`[RateLimit] User ${userId} exceeded quota`);
        return { ok: false, reason: "USER_QUOTA_EXCEEDED" };
      }

      // 2. Tenant-level quota enforcement
      const tenantCount = (await ResilientRedis.get<number>(tenantKey)) || 0;
      if (tenantCount >= this.DEFAULT_TENANT_LIMIT) {
        Logger.error(`[RateLimit] Tenant ${tenantId} exceeded aggregate quota`);
        return { ok: false, reason: "TENANT_QUOTA_EXCEEDED" };
      }

      // 3. Increment counters
      await ResilientRedis.set(userKey, userCount + 1, 60); // 1 min window
      await ResilientRedis.set(tenantKey, tenantCount + 1, 60);

      return { ok: true };
    } catch (err) {
      // Fail-open: don't block users if Redis is down, but log the error
      Logger.error("[RateLimit] Redis error, failing open", err as Error);
      return { ok: true };
    }
  }
}
