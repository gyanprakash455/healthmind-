import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { Logger } from '@/lib/logger';
import { env } from '@/lib/env';

/**
 * PHASE AD — Global Rate Control & Adaptive Throttling
 * Upgrades the rate limiter to support:
 * 1. Adaptive throttling (stricter limits under load)
 * 2. Per-tenant policies (Enterprise vs Free)
 */

const redis = env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN })
  : null;

// Multi-tier rate limits
const TIER_LIMITS = {
  free: { requests: 100, window: "1 m" },
  starter: { requests: 500, window: "1 m" },
  professional: { requests: 2000, window: "1 m" },
  enterprise: { requests: 10000, window: "1 m" },
};

export class AdaptiveRateLimiter {
  private static SYSTEM_LOAD_KEY = "system:load:level";

  /**
   * Execute rate limit check with adaptive logic.
   */
  static async check(req: Request, tenantId: string, plan: keyof typeof TIER_LIMITS = "free") {
    if (!redis) return { success: true, remaining: 999 };

    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const path = new URL(req.url).pathname;
    
    // 1. Get System Load Level (0-100)
    // In production, this would be updated by a monitoring job based on CPU/RAM/Error rates
    const loadLevel = (await redis.get<number>(this.SYSTEM_LOAD_KEY)) || 0;
    
    // 2. Adjust limits based on load (Adaptive Throttling)
    let limitAdjustment = 1.0;
    if (loadLevel > 90) limitAdjustment = 0.2; // Critical: 80% reduction
    else if (loadLevel > 70) limitAdjustment = 0.5; // High: 50% reduction
    else if (loadLevel > 50) limitAdjustment = 0.8; // Moderate: 20% reduction

    // 3. Determine base limit from tier
    const tier = TIER_LIMITS[plan];
    const adjustedRequests = Math.max(1, Math.floor(tier.requests * limitAdjustment));

    // 4. Create specialized limiter for this request
    const limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(adjustedRequests, tier.window as any),
      prefix: `ratelimit:${plan}:${path}`,
    });

    const result = await limiter.limit(`${tenantId}:${ip}`);

    if (!result.success) {
      Logger.warn(`[RateLimit] Blocked request for tenant ${tenantId} (${plan}) on ${path}. Load: ${loadLevel}%`);
    }

    return result;
  }

  /**
   * Set system load level (called by monitoring services).
   */
  static async setSystemLoad(level: number): Promise<void> {
    if (redis) {
      await redis.set(this.SYSTEM_LOAD_KEY, level, { ex: 60 });
    }
  }
}
