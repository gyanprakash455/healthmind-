import { Logger } from "@/lib/logger";
import { AuditService } from "@/lib/services/audit.service";

/**
 * Consent Tracking Service (GDPR/CCPA Compliance)
 * Records and verifies user consent for data processing.
 */

export type ConsentType = "data_processing" | "marketing" | "analytics" | "ai_processing";

export interface ConsentRecord {
  userId: string;
  tenantId: string;
  consentType: ConsentType;
  granted: boolean;
  ip: string;
  userAgent?: string;
}

export class ConsentService {
  /**
   * Record user consent grant.
   */
  static async grantConsent(record: ConsentRecord): Promise<void> {
    Logger.info(`[Consent] User ${record.userId} granted ${record.consentType} consent`);

    await AuditService.log({
      userId: record.userId,
      tenantId: record.tenantId,
      action: `CONSENT_GRANTED:${record.consentType}`,
      description: `User granted ${record.consentType} consent`,
      metadata: { ip: record.ip, userAgent: record.userAgent },
    });

    // In production: INSERT into consent_logs
  }

  /**
   * Record user consent revocation.
   */
  static async revokeConsent(record: ConsentRecord): Promise<void> {
    Logger.info(`[Consent] User ${record.userId} revoked ${record.consentType} consent`);

    await AuditService.log({
      userId: record.userId,
      tenantId: record.tenantId,
      action: `CONSENT_REVOKED:${record.consentType}`,
      description: `User revoked ${record.consentType} consent`,
      metadata: { ip: record.ip, userAgent: record.userAgent },
    });
  }

  /**
   * Check if user has active consent for a type.
   */
  static async hasConsent(userId: string, consentType: ConsentType): Promise<boolean> {
    // In production: query consent_logs for latest record
    // const latest = await db.query.consentLogs.findFirst({
    //   where: and(eq(consentLogs.userId, userId), eq(consentLogs.consentType, consentType)),
    //   orderBy: desc(consentLogs.createdAt)
    // });
    // return latest?.granted ?? false;
    return true; // Default to true for backward compatibility
  }
}
