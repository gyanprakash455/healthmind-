import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 3 — Saga Monitoring & Stuck Transaction Detector
 * Tracks distributed transactions and identifies sagas that are stuck or failed.
 */

export interface SagaState {
  sagaId: string;
  type: string;
  status: "pending" | "completed" | "failed" | "compensating" | "compensated" | "stuck";
  currentStep: number;
  totalSteps: number;
  startTime: string;
  lastUpdate: string;
  error?: string;
}

export class SagaMonitor {
  private static PREFIX = "saga:state:";
  private static STUCK_THRESHOLD_MS = 300_000; // 5 minutes

  /**
   * Record or update saga state.
   */
  static async updateState(sagaId: string, type: string, update: Partial<SagaState>): Promise<void> {
    const key = `${this.PREFIX}${sagaId}`;
    const existing = (await ResilientRedis.get<SagaState>(key)) || {
      sagaId,
      type,
      status: "pending",
      currentStep: 0,
      totalSteps: 0,
      startTime: new Date().toISOString(),
      lastUpdate: new Date().toISOString(),
    };

    const newState = { ...existing, ...update, lastUpdate: new Date().toISOString() };
    await ResilientRedis.set(key, newState, 3600 * 24); // 24h TTL
  }

  /**
   * Detect stuck sagas across the system.
   */
  static async detectStuckSagas(): Promise<SagaState[]> {
    // In production, we'd use SCAN on Redis. For this implementation, we use a registry.
    const registry = await ResilientRedis.get<string[]>("saga:registry") || [];
    const stuck: SagaState[] = [];
    const now = Date.now();

    for (const id of registry) {
      const state = await ResilientRedis.get<SagaState>(`${this.PREFIX}${id}`);
      if (state && state.status === "pending") {
        const lastActive = new Date(state.lastUpdate).getTime();
        if (now - lastActive > this.STUCK_THRESHOLD_MS) {
          state.status = "stuck";
          await this.updateState(id, state.type, { status: "stuck" });
          stuck.push(state);
          Logger.error(`[SagaMonitor] Stuck saga detected: ${id} (${state.type})`);
        }
      }
    }
    return stuck;
  }

  /**
   * Manual intervention: Force retry a saga step.
   */
  static async manualRetry(sagaId: string): Promise<void> {
    Logger.info(`[SagaMonitor] Manual retry initiated for saga: ${sagaId}`);
    await this.updateState(sagaId, "manual", { status: "pending", lastUpdate: new Date().toISOString() });
    // In production, this would re-enqueue the saga job
  }
}
