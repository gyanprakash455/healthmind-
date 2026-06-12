import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";

/**
 * Grace Period Logic
 * When payment fails, allow a 3-7 day grace period before downgrading.
 */

export interface GracePeriod {
  tenantId: string;
  startedAt: string;
  expiresAt: string;
  graceDays: number;
  status: "active" | "expired" | "resolved";
}

const DEFAULT_GRACE_DAYS = 7;

export class GracePeriodManager {
  /**
   * Start a grace period for a tenant after payment failure.
   */
  static async startGracePeriod(tenantId: string, graceDays: number = DEFAULT_GRACE_DAYS): Promise<GracePeriod> {
    const now = new Date();
    const expires = new Date(now.getTime() + graceDays * 24 * 60 * 60 * 1000);

    const period: GracePeriod = {
      tenantId,
      startedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      graceDays,
      status: "active",
    };

    // Store in cache (and in production, persist to DB)
    await RedisCache.set(`grace:${tenantId}`, period, graceDays * 24 * 60 * 60);

    Logger.warn(`[GracePeriod] Started ${graceDays}-day grace for tenant ${tenantId}, expires ${expires.toISOString()}`);
    return period;
  }

  /**
   * Check if a tenant is currently in grace period.
   */
  static async checkGracePeriod(tenantId: string): Promise<{ inGrace: boolean; daysRemaining: number; period?: GracePeriod }> {
    const period = await RedisCache.get<GracePeriod>(`grace:${tenantId}`);
    if (!period || period.status !== "active") {
      return { inGrace: false, daysRemaining: 0 };
    }

    const now = new Date();
    const expires = new Date(period.expiresAt);

    if (now >= expires) {
      period.status = "expired";
      await RedisCache.set(`grace:${tenantId}`, period, 86400);
      Logger.warn(`[GracePeriod] Grace period expired for tenant ${tenantId}`);
      return { inGrace: false, daysRemaining: 0, period };
    }

    const daysRemaining = Math.ceil((expires.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    return { inGrace: true, daysRemaining, period };
  }

  /**
   * Resolve grace period (payment received).
   */
  static async resolveGracePeriod(tenantId: string): Promise<void> {
    const period = await RedisCache.get<GracePeriod>(`grace:${tenantId}`);
    if (period) {
      period.status = "resolved";
      await RedisCache.set(`grace:${tenantId}`, period, 86400);
    }
    Logger.info(`[GracePeriod] Resolved grace period for tenant ${tenantId}`);
  }

  /**
   * Check all tenants and downgrade expired ones.
   * Call this from a scheduled job.
   */
  static async processExpiredGracePeriods(allTenantIds: string[]): Promise<string[]> {
    const downgraded: string[] = [];

    for (const tenantId of allTenantIds) {
      const { inGrace, period } = await this.checkGracePeriod(tenantId);
      if (!inGrace && period?.status === "expired") {
        Logger.warn(`[GracePeriod] Downgrading tenant ${tenantId} — grace period expired`);
        // In production: update subscription status to 'free' / 'suspended'
        downgraded.push(tenantId);
      }
    }

    return downgraded;
  }
}
