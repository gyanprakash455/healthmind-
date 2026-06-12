import { Logger } from "@/lib/logger";
import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { AlertDelivery } from "@/lib/core/obs/alert-delivery";
import { CriticalToggles } from "../feature-flags/critical-toggles";

/**
 * PHASE 5 — Auto-Remediation Engine
 * Self-healing system that automatically takes corrective actions based on health signals.
 */

export type HealthSignal = {
  service: string;
  metric: 'latency' | 'error_rate' | 'availability';
  value: number;
  threshold: number;
};

export class AutoRemediation {
  private static lastMetrics: Record<string, { value: number, ts: number }> = {};
  private static cooldowns: Record<string, number> = {};
  private static executionCounts: Record<string, number> = {};
  private static readonly COOLDOWN_MS = 300_000; // 5 minute cooldown
  private static readonly MAX_ACTIONS_PER_WINDOW = 3;

  /**
   * Evaluate signals and trigger corrective actions.
   * Now includes Predictive Remediation and Remediation Guardrails.
   */
  static async evaluate(signal: HealthSignal): Promise<void> {
    if (!CriticalToggles.isEnabled("infra.auto_remediation")) return;

    const key = `${signal.service}:${signal.metric}`;
    const now = Date.now();

    // Remediation Guardrail: Cooldown Check
    if (this.cooldowns[signal.service] && now < this.cooldowns[signal.service]) {
      return;
    }
    const last = this.lastMetrics[key];
    this.lastMetrics[key] = { value: signal.value, ts: now };

    // 1. Predictive Trigger (Slope Detection)
    if (last) {
      const durationSec = (now - last.ts) / 1000;
      const velocity = (signal.value - last.value) / durationSec;
      
      // If error rate is accelerating by > 5% per second, trigger early mitigation
      if (signal.metric === 'error_rate' && velocity > 0.05) {
        Logger.warn(`[PredictiveRemediation] Accelerating error rate detected for ${signal.service}: velocity=${velocity.toFixed(2)}/s`);
        await this.handleAPIErrorSpike(); // Pre-emptive rate limiting
      }
    }

    // 2. Reactive Trigger (Threshold Breach)
    if (signal.value < signal.threshold) return;

    switch (signal.service) {
      case 'redis':
        await this.handleRedisFailure();
        break;
      case 'database':
        await this.handleDBLatency(signal.value);
        break;
      case 'api_gateway':
        await this.handleAPIErrorSpike();
        break;
      default:
        await AlertDelivery.dispatch('critical', `Manual intervention required for ${signal.service}`, signal);
    }
  }

  private static async handleRedisFailure() {
    await this.markActionTaken('redis');
    Logger.error("[AutoRemediation] ACTION: Switching to in-memory fallback and notifying SRE.");
    await ResilientRedis.set("system:mode:degraded", true, 3600);
    await AlertDelivery.dispatch('critical', 'Redis Region Failover Initiated', { action: 'MEMORY_FALLBACK' });
  }

  private static async handleDBLatency(latency: number) {
    await this.markActionTaken('database');
    Logger.warn(`[AutoRemediation] ACTION: Routing non-critical reads to replicas. Current latency: ${latency}ms`);
    await ResilientRedis.set("db:routing:mode", "replica_only", 600);
  }

  private static async handleAPIErrorSpike() {
    await this.markActionTaken('api_gateway');
    Logger.error("[AutoRemediation] ACTION: Enabling aggressive global rate limiting (Panic Mode).");
    await ResilientRedis.set("ratelimit:panic_mode", true, 300);
  }

  private static async markActionTaken(service: string) {
    this.cooldowns[service] = Date.now() + this.COOLDOWN_MS;
    this.executionCounts[service] = (this.executionCounts[service] || 0) + 1;
    Logger.info(`[AutoRemediation] Cooldown initiated for ${service}. Total actions: ${this.executionCounts[service]}`);
  }

  /**
   * Trigger remediation directly from an SLO violation.
   */
  static async triggerBySLO(metricName: string, value: number, threshold: number): Promise<void> {
    const service = metricName.split('_')[0].toLowerCase();
    const metricType = metricName.includes('LATENCY') ? 'latency' : 
                      metricName.includes('ERROR') ? 'error_rate' : 'availability';

    return this.evaluate({
      service,
      metric: metricType as any,
      value,
      threshold
    });
  }
}
