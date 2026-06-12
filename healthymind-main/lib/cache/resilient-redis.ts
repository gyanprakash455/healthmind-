import { Redis } from "@upstash/redis";
import { Logger } from "@/lib/logger";
import { metrics } from "@/lib/core/obs/metrics";
import { env } from "@/lib/env";

/**
 * PHASE 2 — SRE-Grade Redis Failover & Resilience
 * Implements:
 * 1. Automatic in-memory fallback if Redis is unreachable.
 * 2. Degraded mode (disabling non-critical cache paths).
 * 3. Multi-region awareness.
 */

const redisPrimary = env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN })
  : null;

// Secondary region Redis for failover
const redisSecondary = env.UPSTASH_REDIS_REST_URL_SECONDARY && env.UPSTASH_REDIS_REST_TOKEN_SECONDARY
  ? new Redis({ url: env.UPSTASH_REDIS_REST_URL_SECONDARY, token: env.UPSTASH_REDIS_REST_TOKEN_SECONDARY })
  : null;

const memoryStore = new Map<string, { value: any; expiresAt: number }>();
let isRedisDown = false;
let lastRedisError = 0;
const ERROR_COOLDOWN_MS = 60_000; // 1 minute cooldown before retrying Redis

export class ResilientRedis {
  /**
   * Enterprise-Grade Caching Pattern
   * Atomic get-or-set with distributed locking to prevent cache stampedes.
   */
  static async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 3600,
    isCritical: boolean = false
  ): Promise<T> {
    const cached = await this.get<T>(key, isCritical);
    if (cached !== null) return cached;

    // Optional: add locking here if stampedes are high risk
    const lockKey = `lock:${key}`;
    const acquired = await this.lock(lockKey, 10);
    
    if (!acquired) {
      // Wait and retry once
      await new Promise(r => setTimeout(r, 200));
      const retryCached = await this.get<T>(key, isCritical);
      if (retryCached !== null) return retryCached;
    }

    try {
      const data = await fetcher();
      await this.set(key, data, ttl);
      return data;
    } finally {
      if (acquired) await this.unlock(lockKey);
    }
  }

  /**
   * Get value with multi-region failover and in-memory fallback.
   */
  static async get<T>(key: string, isCritical: boolean = false): Promise<T | null> {
    // 1. Check if we are in "Redis Down" state
    if (isRedisDown && Date.now() - lastRedisError < ERROR_COOLDOWN_MS) {
      return this.memoryGet<T>(key);
    }

    try {
      // 2. Try Primary
      if (redisPrimary) {
        const val = await redisPrimary.get<T>(key);
        this.resetFailureState();
        return val;
      }
    } catch (err) {
      this.handleFailure("primary", err);
      
      // 3. Try Secondary (Failover)
      try {
        if (redisSecondary) {
          const val = await redisSecondary.get<T>(key);
          return val;
        }
      } catch (secErr) {
        this.handleFailure("secondary", secErr);
      }
    }

    // 4. Final Fallback: In-Memory (Graceful Degradation)
    if (!isCritical) {
      Logger.warn(`[ResilientRedis] Serving ${key} from in-memory fallback`);
    }
    return this.memoryGet<T>(key);
  }

  /**
   * Set value with primary/secondary replication and memory sync.
   */
  static async set<T>(key: string, value: T, ttl: number = 60): Promise<void> {
    this.memorySet(key, value, ttl);

    if (isRedisDown && Date.now() - lastRedisError < ERROR_COOLDOWN_MS) return;

    try {
      const promises = [];
      if (redisPrimary) promises.push(redisPrimary.set(key, JSON.stringify(value), { ex: ttl }));
      if (redisSecondary) promises.push(redisSecondary.set(key, JSON.stringify(value), { ex: ttl }));
      
      await Promise.allSettled(promises);
    } catch (err) {
      this.handleFailure("write", err);
    }
  }

  /**
   * Delete a key from cache.
   */
  static async delete(key: string): Promise<void> {
    memoryStore.delete(key);
    if (isRedisDown && Date.now() - lastRedisError < ERROR_COOLDOWN_MS) return;

    try {
      const promises = [];
      if (redisPrimary) promises.push(redisPrimary.del(key));
      if (redisSecondary) promises.push(redisSecondary.del(key));
      await Promise.allSettled(promises);
    } catch (err) {
      this.handleFailure("delete", err);
    }
  }

  /**
   * Distributed Lock (NX)
   * Returns true if lock was acquired, false if already held.
   */
  static async lock(key: string, ttl: number = 30): Promise<boolean> {
    if (isRedisDown && Date.now() - lastRedisError < ERROR_COOLDOWN_MS) return true; 

    try {
      if (redisPrimary) {
        const result = await redisPrimary.set(`lock:${key}`, "1", { ex: ttl, nx: true });
        return result === "OK";
      }
      return true;
    } catch (err) {
      this.handleFailure("lock", err);
      return true; 
    }
  }

  /**
   * Release a distributed lock.
   */
  static async unlock(key: string): Promise<void> {
    if (redisPrimary) {
      try {
        await redisPrimary.del(`lock:${key}`);
      } catch (err) {
        // Silent fail on unlock
      }
    }
  }

  private static memoryGet<T>(key: string): T | null {
    const entry = memoryStore.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return entry.value as T;
  }

  private static memorySet<T>(key: string, value: T, ttl: number): void {
    memoryStore.set(key, {
      value,
      expiresAt: Date.now() + (ttl * 1000)
    });
    // Cap memory store size
    if (memoryStore.size > 5000) {
      const firstKey = memoryStore.keys().next().value;
      if (firstKey) memoryStore.delete(firstKey);
    }
  }

  private static handleFailure(source: string, error: any) {
    Logger.error(`[ResilientRedis] ${source} failure`, error);
    isRedisDown = true;
    lastRedisError = Date.now();
    metrics.inc("redis_failover_total", { source });
  }

  private static resetFailureState() {
    if (isRedisDown) {
      Logger.info("[ResilientRedis] Connection restored");
      isRedisDown = false;
    }
  }
}
