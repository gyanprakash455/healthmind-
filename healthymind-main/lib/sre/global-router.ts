import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 4 — Latency-Aware Global Routing
 * Optimizes user experience by routing traffic to the fastest healthy region.
 */

export interface RegionHealth {
  region: string;
  latencyMs: number;
  isHealthy: boolean;
}

export class GlobalRouter {
  private static REGIONS = ['us-east-1', 'eu-central-1', 'ap-southeast-1'];

  /**
   * Determine the best region for a user based on real-time latency data.
   */
  static async getOptimalRegion(): Promise<string> {
    const healthData = await this.getGlobalHealthMap();
    
    // Sort by latency, filter unhealthy
    const healthyRegions = healthData
      .filter(r => r.isHealthy)
      .sort((a, b) => a.latencyMs - b.latencyMs);

    if (healthyRegions.length === 0) {
      Logger.error("[GlobalRouter] CRITICAL: No healthy regions available!");
      return 'us-east-1'; // Final fallback
    }

    const best = healthyRegions[0].region;
    Logger.debug(`[GlobalRouter] Routing traffic to optimal region: ${best} (${healthyRegions[0].latencyMs}ms)`);
    return best;
  }

  /**
   * Fetch health map from distributed Redis (updated by regional health checkers).
   */
  private static async getGlobalHealthMap(): Promise<RegionHealth[]> {
    const map: RegionHealth[] = [];
    for (const region of this.REGIONS) {
      const data = await ResilientRedis.get<RegionHealth>(`health:region:${region}`);
      if (data) {
        map.push(data);
      } else {
        // Assume default high latency if no data
        map.push({ region, latencyMs: 999, isHealthy: false });
      }
    }
    return map;
  }

  /**
   * Regional health reporter (called by each region's monitor).
   */
  static async reportHealth(region: string, latencyMs: number, isHealthy: boolean): Promise<void> {
    await ResilientRedis.set(`health:region:${region}`, { region, latencyMs, isHealthy }, 60);
  }
}
