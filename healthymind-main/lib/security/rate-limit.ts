import { ResilientRedis } from "../cache/resilient-redis";
import { Logger } from "../logger";

const WINDOW_SIZE = 60; // 1 minute in seconds for Redis EX
const MAX_REQUESTS = 100; // 100 requests per minute

/**
 * Edge-Safe IP Rate Limiter
 * Uses Redis for distributed state, failing open if Redis is unreachable.
 */
export async function checkRateLimit(ip: string): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  const key = `rl:ip:${ip}`;
  const now = Math.floor(Date.now() / 1000);
  const reset = now + WINDOW_SIZE;

  try {
    // We use a simple windowed counter. For more precision, a sliding window could be used.
    const current = await ResilientRedis.get<number>(key) || 0;

    if (current >= MAX_REQUESTS) {
      Logger.warn(`[RateLimit] IP ${ip} exceeded quota`);
      return { 
        success: false, 
        limit: MAX_REQUESTS, 
        remaining: 0, 
        reset 
      };
    }

    // Increment and set TTL if new
    await ResilientRedis.set(key, current + 1, WINDOW_SIZE);

    return { 
      success: true, 
      limit: MAX_REQUESTS, 
      remaining: MAX_REQUESTS - (current + 1), 
      reset 
    };
  } catch (err) {
    // Fail-open: don't block traffic if Redis is down
    Logger.error("[RateLimit] Redis error in middleware, failing open", err as Error);
    return { 
      success: true, 
      limit: MAX_REQUESTS, 
      remaining: 1, 
      reset 
    };
  }
}
