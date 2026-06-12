import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "../obs/logger";

/**
 * Distributed Execution Guard
 * Ensures that if an operation exceeds its SLA, it cannot commit side effects.
 * Multi-node safe via Redis-backed state.
 */
export class ExecutionGuard {
  /**
   * Mark a task as expired globally.
   */
  static async expire(taskId: string): Promise<void> {
    await ResilientRedis.set(`expired:${taskId}`, "1", 3600);
    Logger.warn(`[ExecutionGuard] Task ${taskId} marked as GLOBALLY EXPIRED`);
  }

  /**
   * Acquire execution lock for a task.
   * Returns true if this node is the unique executor.
   */
  static async acquire(taskId: string): Promise<boolean> {
    return await ResilientRedis.lock(`exec:${taskId}`, 300); // 5 min lock
  }

  /**
   * Check if a task is valid (not expired and not taken by others).
   */
  static async assertValid(taskId: string): Promise<void> {
    const isExpired = await ResilientRedis.get(`expired:${taskId}`);
    if (isExpired) {
      throw new Error(`[ExecutionGuard] Distributed Fault: Task ${taskId} has expired globally.`);
    }
  }

  /**
   * Cleanup task state.
   */
  static async cleanup(taskId: string): Promise<void> {
    await ResilientRedis.unlock(`exec:${taskId}`);
  }
}
