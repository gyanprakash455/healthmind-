import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * PHASE X — Chaos Engineering Engine
 * Controlled failure injection for resilience testing.
 * Activate via CHAOS_ENABLED=true and CHAOS_PROBABILITY=0.1 (10%)
 */

export type ChaosTarget = "redis" | "database" | "stripe" | "ai" | "email";

export interface ChaosConfig {
  enabled: boolean;
  probability: number; // 0.0 - 1.0
  targets: Set<ChaosTarget>;
  latencyInjectionMs: number;
}

const config: ChaosConfig = {
  enabled: env.CHAOS_ENABLED,
  probability: env.CHAOS_PROBABILITY,
  targets: new Set<ChaosTarget>(
    env.CHAOS_TARGETS
      .split(",")
      .map((target: string) => target.trim() as ChaosTarget)
  ),
  latencyInjectionMs: env.CHAOS_LATENCY_MS,
};

export class ChaosEngine {
  /**
   * Check if chaos should be injected for a given target.
   */
  static shouldInjectFailure(target: ChaosTarget): boolean {
    if (!config.enabled) return false;
    if (!config.targets.has(target)) return false;
    return Math.random() < config.probability;
  }

  /**
   * Wrap a function with chaos injection.
   * When triggered: throws an error or injects latency.
   */
  static async wrap<T>(target: ChaosTarget, fn: () => Promise<T>, mode: "error" | "latency" | "both" = "error"): Promise<T> {
    if (!this.shouldInjectFailure(target)) {
      return fn();
    }

    Logger.warn(`[ChaosEngine] Injecting ${mode} fault for ${target}`);

    if (mode === "latency" || mode === "both") {
      await new Promise((r) => setTimeout(r, config.latencyInjectionMs));
    }

    if (mode === "error" || mode === "both") {
      throw new Error(`[ChaosEngine] Simulated ${target} failure`);
    }

    return fn();
  }

  /**
   * Simulate specific failures.
   */
  static simulateRedisFailure(): never {
    throw new Error("[ChaosEngine] Redis connection refused (simulated)");
  }

  static simulateDBLatency(): Promise<void> {
    const delay = 2000 + Math.random() * 5000;
    Logger.warn(`[ChaosEngine] DB latency spike: ${Math.round(delay)}ms`);
    return new Promise((r) => setTimeout(r, delay));
  }

  static simulateStripeFailure(): never {
    throw new Error("[ChaosEngine] Stripe API returned 503 (simulated)");
  }

  static simulateAITimeout(): Promise<never> {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error("[ChaosEngine] AI service timeout (simulated)")), 15000)
    );
  }

  /**
   * Runtime toggle.
   */
  static enable(): void { config.enabled = true; }
  static disable(): void { config.enabled = false; }
  static setProbability(p: number): void { config.probability = Math.max(0, Math.min(1, p)); }
  static getConfig(): Readonly<ChaosConfig> { return { ...config, targets: new Set(config.targets) }; }
}
