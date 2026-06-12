import { Logger } from "@/lib/logger";
import { EmailService } from "@/lib/notifications/email";
import { env } from "@/lib/env";

/**
 * Alert Delivery Service
 * Sends critical alerts via Email and Slack webhook.
 */

export class AlertDelivery {
  private static recentlySentAlerts = new Set<string>();

  /**
   * Send an alert via Slack webhook.
   */
  static async sendSlack(message: string, level: "info" | "warning" | "critical", details?: Record<string, any>): Promise<void> {
    const webhookUrl = env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) {
      Logger.warn("[AlertDelivery] Slack webhook not configured");
      return;
    }

    const emoji = level === "critical" ? "🚨" : level === "warning" ? "⚠️" : "ℹ️";
    const color = level === "critical" ? "#dc2626" : level === "warning" ? "#f59e0b" : "#3b82f6";

    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attachments: [
            {
              color,
              title: `${emoji} MindCampus Alert — ${level.toUpperCase()}`,
              text: message,
              fields: details
                ? Object.entries(details).map(([title, value]) => ({
                    title,
                    value: String(value),
                    short: true,
                  }))
                : [],
              ts: Math.floor(Date.now() / 1000),
            },
          ],
        }),
        signal: AbortSignal.timeout(5000),
      });
      Logger.info(`[AlertDelivery] Slack alert sent: ${level}`);
    } catch (error: any) {
      Logger.error("[AlertDelivery] Slack delivery failed", error);
    }
  }

  /**
   * Send an alert via Email.
   */
  static async sendEmail(to: string, subject: string, body: string): Promise<void> {
    await EmailService.send({
      to,
      subject: `[MindCampus Alert] ${subject}`,
      html: `<div style="font-family: sans-serif; padding: 20px;">
        <h2 style="color: #dc2626;">⚠️ System Alert</h2>
        <p>${body}</p>
        <hr/>
        <small style="color: #666;">MindCampus Alert System — ${new Date().toISOString()}</small>
      </div>`,
    });
  }

  /**
   * Dispatch an alert to all configured channels.
   * Includes noise reduction (throttling identical alerts).
   */
  static async dispatch(level: "info" | "warning" | "critical", message: string, details?: Record<string, any>): Promise<void> {
    // Noise Reduction: Group/Throttle identical alerts within a 1-minute window
    const alertFingerprint = `${level}:${message}:${JSON.stringify(details || {})}`;
    if (this.recentlySentAlerts.has(alertFingerprint)) {
      return; 
    }
    this.recentlySentAlerts.add(alertFingerprint);
    setTimeout(() => this.recentlySentAlerts.delete(alertFingerprint), 60_000);

    // Always send to Slack
    await this.sendSlack(message, level, details);

    // Send email only for critical alerts
    if (level === "critical") {
      const alertEmail = env.ALERT_EMAIL;
      if (alertEmail) {
        await this.sendEmail(alertEmail, message, JSON.stringify(details || {}, null, 2));
      }
    }
  }
}
