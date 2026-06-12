import { Logger } from "../logger";

/**
 * Critical System Toggles
 * Allows SREs to disable heavy infrastructure layers during emergency or cost optimization windows.
 */
export class CriticalToggles {
  private static flags: Record<string, boolean> = {
    "infra.wal_enabled": true,
    "infra.multi_region_routing": true,
    "infra.replay_system": true,
    "infra.auto_remediation": true,
    "infra.distributed_cb": true,
  };

  /**
   * Check if a critical system is enabled.
   */
  static isEnabled(flag: string): boolean {
    const enabled = this.flags[flag] ?? true;
    if (!enabled) {
      Logger.warn(`[CriticalToggles] System ${flag} is currently DISABLED`);
    }
    return enabled;
  }

  /**
   * Emergency override (SRE use only).
   */
  static setOverride(flag: string, value: boolean) {
    Logger.warn(`[CriticalToggles] OVERRIDE: Setting ${flag} to ${value}`);
    this.flags[flag] = value;
  }
}
