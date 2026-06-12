import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { env } from "@/lib/env";

// Use an in-memory fallback if Redis is not configured
const inMemoryCache = new Map();

// Initialize Redis client only if environment variables are present
const redis = env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

// Helper to create a fallback in-memory rate limiter
const createMemoryLimiter = (requests: number, windowMs: number) => {
  return async (identifier: string) => {
    const now = Date.now();
    const windowStart = now - (now % windowMs);
    const key = `${identifier}:${windowStart}`;
    
    let current = inMemoryCache.get(key) || 0;
    current++;
    inMemoryCache.set(key, current);

    // Cleanup old keys periodically (very basic)
    if (Math.random() < 0.01) {
      for (const [k] of inMemoryCache.entries()) {
        const keyTime = parseInt(k.split(':')[1] || '0', 10);
        if (now - keyTime > windowMs * 2) {
          inMemoryCache.delete(k);
        }
      }
    }

    return {
      success: current <= requests,
      limit: requests,
      remaining: Math.max(0, requests - current),
      reset: windowStart + windowMs,
    };
  };
};

// Define Rate Limiters
// /api/chat -> strict (10 req/min)
const chatLimiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 m"), analytics: true })
  : { limit: createMemoryLimiter(10, 60000) };

// /api/emotion/* -> medium (30 req/min)
const emotionLimiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, "1 m"), analytics: true })
  : { limit: createMemoryLimiter(30, 60000) };

// /api/auth/* -> strict burst control (5 req/min)
const authLimiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "1 m"), analytics: true })
  : { limit: createMemoryLimiter(5, 60000) };

// Default -> standard (100 req/min)
const defaultLimiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(100, "1 m"), analytics: true })
  : { limit: createMemoryLimiter(100, 60000) };

export async function rateLimit(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
  const userId = request.headers.get("x-user-id") || "anonymous";
  const tenantId = request.headers.get("x-tenant-id") || "global";
  
  const url = new URL(request.url);
  const path = url.pathname;

  // Rate limit on three dimensions:
  // 1. IP-based (Bot/DOS protection)
  // 2. User-based (Individual abuse)
  // 3. Tenant-based (Resource exhaustion protection)
  
  const identifiers = [
    `ratelimit:ip:${ip}`,
    `ratelimit:user:${userId}`,
    `ratelimit:tenant:${tenantId}`
  ];

  let limiter;
  if (path.startsWith('/api/chat')) {
    limiter = chatLimiter;
  } else if (path.startsWith('/api/emotion')) {
    limiter = emotionLimiter;
  } else if (path.startsWith('/api/auth')) {
    limiter = authLimiter;
  } else {
    limiter = defaultLimiter;
  }

  // Check all dimensions
  for (const id of identifiers) {
    const result = await limiter.limit(id);
    if (!result.success) return result;
  }

  return { success: true };
}
