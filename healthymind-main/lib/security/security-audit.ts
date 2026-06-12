import { Logger } from "@/lib/logger";
import { AuditService } from "@/lib/services/audit.service";

/**
 * Security Audit Logger
 * Logs security-specific events: login, permission denied, role escalation.
 */

export type SecurityEventType =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILURE"
  | "PERMISSION_DENIED"
  | "ROLE_ESCALATION_ATTEMPT"
  | "ACCOUNT_LOCKED"
  | "WAF_BLOCK"
  | "CSRF_FAILURE"
  | "SESSION_EXPIRED"
  | "DATA_EXPORT"
  | "DATA_DELETION";

export interface SecurityEvent {
  type: SecurityEventType;
  userId?: string;
  tenantId?: string;
  ip: string;
  userAgent?: string;
  details?: Record<string, any>;
}

export class SecurityAudit {
  /**
   * Log a security event. Persists to audit_logs + security_audit_logs.
   */
  static async log(event: SecurityEvent): Promise<void> {
    Logger.info(`[SecurityAudit] ${event.type}`, {
      userId: event.userId,
      tenantId: event.tenantId,
      ip: event.ip,
      ...event.details,
    });

    // Persist to audit service
    try {
      await AuditService.log({
        userId: event.userId || "anonymous",
        tenantId: event.tenantId || "system",
        action: `SECURITY:${event.type}`,
        description: `Security event: ${event.type}`,
        metadata: {
          ip: event.ip,
          userAgent: event.userAgent,
          ...event.details,
        },
      });
    } catch (err) {
      // Never let audit logging failures crash the request
      Logger.error("[SecurityAudit] Failed to persist security event", err instanceof Error ? err : undefined);
    }
  }

  /**
   * Convenience: Log login success.
   */
  static async loginSuccess(userId: string, tenantId: string, ip: string): Promise<void> {
    await this.log({ type: "LOGIN_SUCCESS", userId, tenantId, ip });
  }

  /**
   * Convenience: Log login failure.
   */
  static async loginFailure(email: string, ip: string, reason?: string): Promise<void> {
    await this.log({ type: "LOGIN_FAILURE", ip, details: { email, reason } });
  }

  /**
   * Convenience: Log permission denied.
   */
  static async permissionDenied(userId: string, tenantId: string, ip: string, resource: string): Promise<void> {
    await this.log({ type: "PERMISSION_DENIED", userId, tenantId, ip, details: { resource } });
  }

  /**
   * Convenience: Log role escalation attempt.
   */
  static async roleEscalationAttempt(userId: string, tenantId: string, ip: string, requestedRole: string): Promise<void> {
    await this.log({ type: "ROLE_ESCALATION_ATTEMPT", userId, tenantId, ip, details: { requestedRole } });
  }
}
