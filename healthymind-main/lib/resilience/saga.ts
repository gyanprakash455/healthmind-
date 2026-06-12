import { Logger } from "@/lib/logger";
import { RedisCache } from "@/lib/cache/redis";
import { AuditService } from "@/lib/services/audit.service";

/**
 * PHASE Z — Saga Pattern Implementation
 * Ensures multi-step distributed operations are consistent.
 * Each step has an execute() and compensate() function.
 * If any step fails, all previous steps are compensated in reverse order.
 */

export interface SagaStep<T = any> {
  name: string;
  execute: () => Promise<T>;
  compensate: (result: T) => Promise<void>;
}

export interface SagaResult {
  success: boolean;
  completedSteps: string[];
  failedStep?: string;
  error?: string;
  results: Record<string, any>;
}

export class SagaOrchestrator {
  /**
   * Execute a saga (ordered sequence of compensatable steps).
   */
  static async execute(sagaId: string, steps: SagaStep[]): Promise<SagaResult> {
    const completedSteps: { name: string; result: any; compensate: (r: any) => Promise<void> }[] = [];
    const results: Record<string, any> = {};

    Logger.info(`[Saga] Starting saga: ${sagaId} with ${steps.length} steps`);

    for (const step of steps) {
      try {
        Logger.info(`[Saga] Executing step: ${step.name}`);
        const result = await step.execute();
        completedSteps.push({ name: step.name, result, compensate: step.compensate });
        results[step.name] = result;
      } catch (error: any) {
        Logger.error(`[Saga] Step failed: ${step.name} — ${error.message}`);

        // Compensate all completed steps in reverse order
        Logger.warn(`[Saga] Compensating ${completedSteps.length} completed steps...`);
        for (let i = completedSteps.length - 1; i >= 0; i--) {
          const completed = completedSteps[i];
          try {
            await completed.compensate(completed.result);
            Logger.info(`[Saga] Compensated: ${completed.name}`);
          } catch (compError: any) {
            // Compensation failure is critical — log and continue
            Logger.error(`[Saga] CRITICAL: Compensation failed for ${completed.name}: ${compError.message}`);
          }
        }

        // Audit the failure
        await AuditService.log({
          userId: "system",
          tenantId: "system",
          action: "SAGA_FAILED",
          description: `Saga ${sagaId} failed at step ${step.name}`,
          metadata: { sagaId, failedStep: step.name, error: error.message, compensated: completedSteps.map((s) => s.name) },
        });

        return {
          success: false,
          completedSteps: completedSteps.map((s) => s.name),
          failedStep: step.name,
          error: error.message,
          results,
        };
      }
    }

    Logger.info(`[Saga] Saga ${sagaId} completed successfully`);
    return {
      success: true,
      completedSteps: completedSteps.map((s) => s.name),
      results,
    };
  }
}

/**
 * Z2: Distributed Idempotency Guard
 * Prevents duplicate processing using Redis-backed deduplication keys.
 */
export class IdempotencyGuard {
  /**
   * Check and claim an idempotency key. Returns true if this is the first claim.
   */
  static async claim(key: string, ttlSeconds: number = 3600): Promise<boolean> {
    const redisKey = `idem:${key}`;
    const existing = await RedisCache.get<boolean>(redisKey);

    if (existing) {
      Logger.info(`[Idempotency] Duplicate request blocked: ${key}`);
      return false;
    }

    await RedisCache.set(redisKey, true, ttlSeconds);
    return true;
  }

  /**
   * Release an idempotency key (for retry scenarios).
   */
  static async release(key: string): Promise<void> {
    await RedisCache.del(`idem:${key}`);
  }

  /**
   * Wrap a function with idempotency protection.
   */
  static async executeOnce<T>(key: string, fn: () => Promise<T>, ttlSeconds: number = 3600): Promise<{ executed: boolean; result?: T }> {
    const claimed = await this.claim(key, ttlSeconds);
    if (!claimed) {
      return { executed: false };
    }

    try {
      const result = await fn();
      return { executed: true, result };
    } catch (error) {
      // Release key on failure so it can be retried
      await this.release(key);
      throw error;
    }
  }
}
