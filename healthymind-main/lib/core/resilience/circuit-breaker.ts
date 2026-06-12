import { Logger } from "../obs/logger";
import { metrics } from "../obs/metrics";
import { env } from "@/lib/env";

/**
 * Lightweight Circuit Breaker
 */
export class CircuitBreaker {
  private static states = new Map<string, {
    failures: number;
    lastFailure: number;
    status: "CLOSED" | "OPEN" | "HALF_OPEN";
  }>();

  private static THRESHOLD = 5;
  private static COOLDOWN_MS = 30000;

  public static async execute<T>(key: string, fn: () => Promise<T>, fallback: (error?: any) => Promise<T> | T, timeoutMs = env.DEFAULT_TIMEOUT_MS): Promise<T> {
    const state = this.states.get(key) || { failures: 0, lastFailure: 0, status: "CLOSED" };
    
    // Check if open
    if (state.status === "OPEN") {
      if (Date.now() - state.lastFailure > this.COOLDOWN_MS) {
        state.status = "HALF_OPEN";
      } else {
        metrics.inc("circuit_breaker_rejected_total", { key });
        return fallback();
      }
    }

    try {
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error("Circuit Breaker Timeout")), timeoutMs)
      );
      const result = await Promise.race([fn(), timeoutPromise]);
      
      // Success -> Reset
      state.failures = 0;
      state.status = "CLOSED";
      this.states.set(key, state);
      
      return result;
    } catch (err) {
      state.failures++;
      state.lastFailure = Date.now();
      
      if (state.failures >= this.THRESHOLD) {
        state.status = "OPEN";
        Logger.error(`[CircuitBreaker] Opening circuit for ${key}`);
        metrics.inc("circuit_breaker_opened_total", { key });
      }
      
      this.states.set(key, state);
      return fallback(err);
    }
  }
}

/**
 * Idempotency Helper
 */
const seenKeys = new Set<string>();
export function isIdempotent(key: string | null): boolean {
  if (!key) return true; // Skip if no key provided
  if (seenKeys.has(key)) return false;
  seenKeys.add(key);
  
  // Cleanup after 1 hour (simplified)
  setTimeout(() => seenKeys.delete(key), 3600000);
  return true;
}
