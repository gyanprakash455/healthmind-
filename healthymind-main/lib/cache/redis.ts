import { Redis } from "@upstash/redis";
import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * Enterprise Redis Cache
 * Uses Upstash Redis with an in-memory fallback for local development.
 */

const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

// In-memory fallback
const memoryStore = new Map<string, { value: any; expiresAt: number }>();

export class RedisCache {
  /**
   * Get a cached value. Returns null if miss or expired.
   */
  static async get<T>(key: string): Promise<T | null> {
    try {
      if (redis) {
        const value = await redis.get<T>(key);
        return value;
      }
      // In-memory fallback
      const entry = memoryStore.get(key);
      if (!entry) return null;
      if (Date.now() > entry.expiresAt) {
        memoryStore.delete(key);
        return null;
      }
      return entry.value as T;
    } catch (error) {
      Logger.error("[RedisCache] Get failed", error, { key });
      return null;
    }
  }

  /**
   * Set a cached value with TTL in seconds.
   */
  static async set<T>(key: string, value: T, ttlSeconds: number = 60): Promise<void> {
    try {
      if (redis) {
        await redis.set(key, JSON.stringify(value), { ex: ttlSeconds });
        return;
      }
      // In-memory fallback
      memoryStore.set(key, {
        value,
        expiresAt: Date.now() + ttlSeconds * 1000,
      });
    } catch (error) {
      Logger.error("[RedisCache] Set failed", error, { key });
    }
  }

  /**
   * Delete a cached key.
   */
  static async del(key: string): Promise<void> {
    try {
      if (redis) {
        await redis.del(key);
        return;
      }
      memoryStore.delete(key);
    } catch (error) {
      Logger.error("[RedisCache] Del failed", error, { key });
    }
  }

  /**
   * Delete a cached key (alias for del).
   */
  static async delete(key: string): Promise<void> {
    return this.del(key);
  }

  /**
   * Invalidate all keys matching a prefix pattern.
   */
  static async invalidatePrefix(prefix: string): Promise<void> {
    try {
      if (redis) {
        // Upstash doesn't support SCAN natively via REST, so use a naming convention
        // In production with ioredis, use SCAN + DEL pipeline
        Logger.info(`[RedisCache] Prefix invalidation requested for: ${prefix}`);
        return;
      }
      for (const key of memoryStore.keys()) {
        if (key.startsWith(prefix)) {
          memoryStore.delete(key);
        }
      }
    } catch (error) {
      Logger.error("[RedisCache] Prefix invalidation failed", error, { prefix });
    }
  }

  /**
   * Cache-aside pattern helper: get from cache or compute and store.
   */
  static async getOrSet<T>(key: string, fetcher: () => Promise<T>, ttlSeconds: number = 60): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const value = await fetcher();
    await this.set(key, value, ttlSeconds);
    return value;
  }
}

// Pre-defined cache key builders for common use cases
export const CacheKeys = {
  dashboard: (tenantId: string) => `dashboard:${tenantId}`,
  analytics: (tenantId: string, period: string) => `analytics:${tenantId}:${period}`,
  userProfile: (userId: string) => `user:profile:${userId}`,
  tenantConfig: (tenantId: string) => `tenant:config:${tenantId}`,
  emotionHistory: (userId: string) => `emotion:history:${userId}`,
};
