import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";
import { env } from "@/lib/env";

/**
 * AI Monitoring Dashboard Data Provider
 * Tracks success rates, latency, costs for the AI pipeline.
 */

export interface AIMetricsSnapshot {
  totalRequests: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  totalTokens: number;
  estimatedCostUSD: number;
  period: string;
}

// In-memory metrics buffer (flushed periodically)
const latencies: number[] = [];
let successCount = 0;
let failureCount = 0;
let totalTokens = 0;

const COST_PER_1K_TOKENS = env.AI_COST_PER_1K_TOKENS;

export class AIMonitor {
  /**
   * Record a successful AI call.
   */
  static recordSuccess(latencyMs: number, tokens: number): void {
    successCount++;
    latencies.push(latencyMs);
    totalTokens += tokens;

    // Keep buffer bounded
    if (latencies.length > 10_000) {
      latencies.splice(0, latencies.length - 5_000);
    }
  }

  /**
   * Record a failed AI call.
   */
  static recordFailure(latencyMs: number): void {
    failureCount++;
    latencies.push(latencyMs);
  }

  /**
   * Get current snapshot of AI metrics.
   */
  static getSnapshot(): AIMetricsSnapshot {
    const total = successCount + failureCount;
    const sorted = [...latencies].sort((a, b) => a - b);
    const avg = sorted.length > 0 ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
    const p95 = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.95)] : 0;

    return {
      totalRequests: total,
      successCount,
      failureCount,
      successRate: total > 0 ? (successCount / total) * 100 : 100,
      avgLatencyMs: Math.round(avg),
      p95LatencyMs: Math.round(p95),
      totalTokens,
      estimatedCostUSD: Math.round((totalTokens / 1000) * COST_PER_1K_TOKENS * 100) / 100,
      period: new Date().toISOString().slice(0, 10),
    };
  }

  /**
   * Persist snapshot to cache (call from periodic job).
   */
  static async persistSnapshot(): Promise<void> {
    const snapshot = this.getSnapshot();
    const key = `ai:metrics:${snapshot.period}`;
    await RedisCache.set(key, snapshot, 86400 * 7);
    Logger.info("[AIMonitor] Snapshot persisted", { successRate: String(snapshot.successRate) });
  }

  /**
   * Reset counters (call at start of each period).
   */
  static reset(): void {
    successCount = 0;
    failureCount = 0;
    totalTokens = 0;
    latencies.length = 0;
  }
}
