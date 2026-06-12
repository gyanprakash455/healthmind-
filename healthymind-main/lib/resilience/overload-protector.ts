import { RedisCache } from "@/lib/cache/redis";
import { Logger } from "@/lib/logger";
import { metrics } from "@/lib/core/obs/metrics";

/**
 * PHASE AE — Resource Governance & Overload Protection
 * Enforces hard limits on usage and protects the system from cascading failure
 * by shedding load on non-critical features during high stress.
 */

export class OverloadProtector {
  private static LOAD_THRESHOLD = 85; // 85% load triggers protection

  /**
   * Determine if a feature should be allowed based on its criticality.
   * Priority 0: Critical (Auth, Core Health)
   * Priority 1: High (Mood, Journal, Chat)
   * Priority 2: Medium (Analytics, Export)
   * Priority 3: Low (Recommendations, Legacy features)
   */
  static async shouldAllow(priority: 0 | 1 | 2 | 3, featureName: string): Promise<boolean> {
    const loadLevel = await this.getCurrentLoad();
    
    if (loadLevel < this.LOAD_THRESHOLD) return true;

    // Overload detected: Shed load based on priority
    let allowed = false;
    switch (priority) {
      case 0: allowed = true; break; // Always allow critical
      case 1: allowed = loadLevel < 95; break; // Shed at 95%
      case 2: allowed = loadLevel < 90; break; // Shed at 90%
      case 3: allowed = loadLevel < 85; break; // Shed at 85%
    }

    if (!allowed) {
      Logger.error(`[OverloadProtection] SHEDDING LOAD: Feature ${featureName} (Priority ${priority}) blocked. Load: ${loadLevel}%`);
      metrics.inc("resource_governance_load_shed_total", { feature: featureName });
    }

    return allowed;
  }

  /**
   * Get current system load level from Redis.
   */
  private static async getCurrentLoad(): Promise<number> {
    return (await RedisCache.get<number>("system:load:level")) || 0;
  }

  /**
   * Enforce hard usage limits (API tokens, Storage, etc.)
   */
  static async enforceHardLimit(tenantId: string, resource: string, current: number, limit: number): Promise<boolean> {
    if (current >= limit) {
      Logger.warn(`[ResourceGovernance] Hard limit exceeded for tenant ${tenantId} on ${resource}: ${current}/${limit}`);
      metrics.inc("resource_governance_limit_exceeded_total", { tenantId, resource });
      return false;
    }
    return true;
  }
}
