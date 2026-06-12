import { Logger, LogContext } from "@/lib/logger";
import { eventBus } from "@/lib/events/event-bus";

export type AlertLevel = "info" | "warning" | "critical";

export interface AlertConfig {
  name: string;
  level: AlertLevel;
  condition: (value: number) => boolean;
  cooldownMs: number;
}

/**
 * Enterprise Alert Manager
 * Triggers alerts for payment failures, AI failures, and server error spikes.
 */
export class AlertManager {
  private static lastAlertTime = new Map<string, number>();

  private static readonly ALERT_CONFIGS: AlertConfig[] = [
    {
      name: "payment_failure",
      level: "critical",
      condition: (count) => count > 0,
      cooldownMs: 5 * 60 * 1000, // 5 min cooldown
    },
    {
      name: "ai_failure",
      level: "warning",
      condition: (count) => count >= 3,
      cooldownMs: 10 * 60 * 1000,
    },
    {
      name: "server_error_spike",
      level: "critical",
      condition: (count) => count >= 10,
      cooldownMs: 2 * 60 * 1000,
    },
  ];

  /**
   * Check and fire an alert if conditions are met and cooldown has elapsed.
   */
  public static trigger(alertName: string, value: number, context?: LogContext) {
    const config = this.ALERT_CONFIGS.find((c) => c.name === alertName);
    if (!config) {
      Logger.warn(`[AlertManager] Unknown alert: ${alertName}`);
      return;
    }

    if (!config.condition(value)) return;

    const now = Date.now();
    const lastFired = this.lastAlertTime.get(alertName) || 0;
    if (now - lastFired < config.cooldownMs) return;

    this.lastAlertTime.set(alertName, now);

    const alertPayload = {
      name: alertName,
      level: config.level,
      value,
      timestamp: new Date().toISOString(),
      ...context,
    };

    Logger.error(`[ALERT] ${config.level.toUpperCase()}: ${alertName} triggered (value=${value})`, null, context);

    // Emit event for downstream consumers (email, Slack, PagerDuty, etc.)
    eventBus.emit("system.alert", alertPayload);

    // In production, integrate with:
    // - PagerDuty API for critical alerts
    // - Slack Webhook for warnings
    // - Email via Resend for payment failures
  }
}
