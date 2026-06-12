import { Logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuditPayload {
  userId: string;
  tenantId: string;
  action: string;
  description: string;
  metadata?: Record<string, any>;
}

/**
 * AuditService
 * Ensures all sensitive clinical and administrative actions are logged for compliance.
 */
export class AuditService {
  public static async log(payload: AuditPayload) {
    Logger.info(`[AuditService] Logging action: ${payload.action}`, { userId: payload.userId, tenantId: payload.tenantId });

    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.rpc("log_activity", {
        p_user_id: payload.userId,
        p_tenant_id: payload.tenantId,
        p_action: payload.action,
        p_description: payload.description,
        p_metadata: payload.metadata || {}
      });

      if (error) {
        Logger.error("[AuditService] Database error:", error, { userId: payload.userId, tenantId: payload.tenantId });
      }
    }

    return { success: true };
  }
}
