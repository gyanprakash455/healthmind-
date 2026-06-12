import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";
import type { Resend as ResendType } from "resend";

/**
 * Email Delivery Channel using Resend
 * Resend is already a dependency in this project.
 */

let resendClient: ResendType | null = null;

async function getResendClient(): Promise<ResendType | null> {
  if (!resendClient && env.RESEND_API_KEY) {
    const { Resend } = await import("resend");
    resendClient = new Resend(env.RESEND_API_KEY);
  }
  return resendClient;
}

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export class EmailService {
  static async send(payload: EmailPayload): Promise<{ success: boolean; id?: string; error?: string }> {
    const client = await getResendClient();
    if (!client) {
      Logger.warn("[EmailService] Resend not configured, skipping email send");
      return { success: false, error: "Email service not configured" };
    }

    try {
      const { data, error } = await client.emails.send({
        from: payload.from || "MindCampus <noreply@mindcampus.app>",
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });

      if (error) {
        Logger.error("[EmailService] Send failed", error);
        return { success: false, error: error.message };
      }

      Logger.info(`[EmailService] Email sent successfully: ${data?.id}`);
      return { success: true, id: data?.id };
    } catch (error: any) {
      Logger.error("[EmailService] Send exception", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send a payment failure notification.
   */
  static async sendPaymentFailure(email: string, tenantName: string): Promise<void> {
    await this.send({
      to: email,
      subject: "⚠️ Payment Failed — MindCampus",
      html: `
        <h2>Payment Failed</h2>
        <p>We were unable to process the latest payment for <strong>${tenantName}</strong>.</p>
        <p>Please update your payment method in the billing dashboard to avoid service interruption.</p>
        <p>— The MindCampus Team</p>
      `,
    });
  }

  /**
   * Send a crisis alert notification to counselor.
   */
  static async sendCrisisAlert(counselorEmail: string, studentName: string): Promise<void> {
    await this.send({
      to: counselorEmail,
      subject: "🚨 Crisis Alert — Immediate Attention Required",
      html: `
        <h2>Student Crisis Alert</h2>
        <p>A student (<strong>${studentName}</strong>) has triggered a high-risk crisis indicator.</p>
        <p>Please review their profile and take appropriate action immediately.</p>
        <p>— MindCampus Alert System</p>
      `,
    });
  }
}
