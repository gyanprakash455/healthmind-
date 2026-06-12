import { Redis } from "@upstash/redis";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL!,
  token: env.UPSTASH_REDIS_REST_TOKEN!,
});

/**
 * PHASE 6 — Hardened Distributed Circuit Breaker
 * Uses Redis Lua scripts for atomic state coordination across distributed instances.
 * Prevents race conditions and ensures O(1) state consistency.
 */

const CB_LUA_SCRIPT = `
  local key = KEYS[1]
  local action = ARGV[1]
  local threshold = tonumber(ARGV[2])
  local cooldown = tonumber(ARGV[3])
  local now = tonumber(ARGV[4])

  local state = redis.call('HMGET', key, 'status', 'failures', 'lastFailure')
  local status = state[1] or 'CLOSED'
  local failures = tonumber(state[2] or 0)
  local lastFailure = tonumber(state[3] or 0)

  if action == 'CHECK' then
    if status == 'OPEN' then
      if (now - lastFailure) > cooldown then
        redis.call('HSET', key, 'status', 'HALF_OPEN')
        return 'HALF_OPEN'
      end
      return 'OPEN'
    end
    return status
  elseif action == 'SUCCESS' then
    redis.call('HMSET', key, 'status', 'CLOSED', 'failures', 0)
    return 'CLOSED'
  elseif action == 'FAILURE' then
    failures = failures + 1
    if failures >= threshold then
      redis.call('HMSET', key, 'status', 'OPEN', 'failures', failures, 'lastFailure', now)
      return 'OPEN'
    else
      redis.call('HSET', key, 'failures', failures)
      return 'CLOSED'
    end
  end
`;

export class DistributedCircuitBreaker {
  public static async execute<T>(
    key: string,
    fn: () => Promise<T>,
    fallback: () => T | Promise<T>,
    threshold: number = 5,
    cooldownMs: number = 30000
  ): Promise<T> {
    const stateKey = `cb:v2:${key}`;
    const now = Date.now();

    try {
      // 1. Atomic State Check
      const status = await redis.eval(CB_LUA_SCRIPT, [stateKey], ["CHECK", threshold, cooldownMs, now]);

      if (status === "OPEN") {
        return fallback();
      }

      // 2. Execution
      try {
        const result = await fn();
        // 3. Atomic Success Record
        await redis.eval(CB_LUA_SCRIPT, [stateKey], ["SUCCESS", threshold, cooldownMs, now]);
        return result;
      } catch (error) {
        // 4. Atomic Failure Record
        await redis.eval(CB_LUA_SCRIPT, [stateKey], ["FAILURE", threshold, cooldownMs, now]);
        return fallback();
      }
    } catch (error) {
      Logger.error(`[CircuitBreaker] Script execution failed for ${key}`, error as Error);
      return fn(); // Fail-open on infrastructure failure
    }
  }
}
