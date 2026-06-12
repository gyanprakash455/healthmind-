import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 5 — Feature Flag Engine
 * Supports dynamic toggles, per-tenant overrides, and percentage rollouts.
 * Includes a global kill switch for emergency feature disabling.
 */

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  percentage: number; // 0 to 100
  tenantOverrides: Record<string, boolean>;
  description?: string;
}

export class FeatureFlagEngine {
  private static CACHE_PREFIX = "ff:";
  private static KILL_SWITCH_KEY = "ff:global:kill_switch";

  /**
   * Check if a feature is enabled for a specific tenant and user.
   */
  static async isEnabled(flagKey: string, tenantId: string, userId?: string): Promise<boolean> {
    // 1. Check Global Kill Switch
    const isKillSwitchOn = await ResilientRedis.get<boolean>(this.KILL_SWITCH_KEY);
    if (isKillSwitchOn) {
      Logger.warn(`[FeatureFlag] Global kill switch active. Feature ${flagKey} blocked.`);
      return false;
    }

    // 2. Fetch Flag Configuration
    const flag = await this.getFlag(flagKey);
    if (!flag) return false;

    // 3. Check Tenant Overrides
    if (tenantId in flag.tenantOverrides) {
      return flag.tenantOverrides[tenantId];
    }

    // 4. Check Global Enabled State
    if (!flag.enabled) return false;

    // 5. Handle Percentage Rollout
    if (flag.percentage === 100) return true;
    if (flag.percentage === 0) return false;

    if (userId) {
      // Deterministic rollout based on userId hash
      const hash = this.simpleHash(`${flagKey}:${userId}`);
      return (hash % 100) < flag.percentage;
    }

    return Math.random() * 100 < flag.percentage;
  }

  /**
   * Global Kill Switch: Disable all non-critical features instantly.
   */
  static async activateKillSwitch(): Promise<void> {
    await ResilientRedis.set(this.KILL_SWITCH_KEY, true, 3600 * 24); // 24h safety
    Logger.error("[FeatureFlag] GLOBAL KILL SWITCH ACTIVATED");
  }

  static async deactivateKillSwitch(): Promise<void> {
    await ResilientRedis.delete(this.KILL_SWITCH_KEY);
    Logger.info("[FeatureFlag] Global kill switch deactivated");
  }

  /**
   * Update or create a feature flag.
   */
  static async setFlag(flag: FeatureFlag): Promise<void> {
    await ResilientRedis.set(`${this.CACHE_PREFIX}${flag.key}`, flag, 3600 * 24 * 7);
    Logger.info(`[FeatureFlag] Updated flag: ${flag.key}`, { enabled: flag.enabled, percentage: flag.percentage });
  }

  private static async getFlag(key: string): Promise<FeatureFlag | null> {
    return ResilientRedis.get<FeatureFlag>(`${this.CACHE_PREFIX}${key}`);
  }

  private static simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }
}
