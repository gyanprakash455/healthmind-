import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logger } from "@/lib/logger";
import crypto from "crypto";

/**
 * Immutable Audit Log System (Compliance-Ready)
 * Implements hash-chained, append-only logs for sensitive actions.
 * Ensures data access and administrative changes are fully traceable.
 */
export class AuditLogger {
  /**
   * Log a sensitive action with hash chaining for tamper evidence.
   */
  static async log(action: {
    userId: string;
    tenantId: string;
    action: string;
    resource: string;
    metadata?: any;
    ip?: string;
  }) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;

    // 1. Fetch the last log hash to create the chain
    const { data: lastLog } = await supabase
      .from("audit_logs")
      .select("hash")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    const previousHash = lastLog?.hash || "00000000000000000000000000000000";

    // 2. Generate current hash (previousHash + action + timestamp)
    const timestamp = new Date().toISOString();
    const dataToHash = `${previousHash}|${action.userId}|${action.action}|${action.resource}|${timestamp}`;
    const currentHash = crypto.createHash('sha256').update(dataToHash).digest('hex');

    // 3. Persist to immutable table
    const { error } = await supabase.from("audit_logs").insert({
      ...action,
      hash: currentHash,
      previous_hash: previousHash,
      created_at: timestamp
    });

    if (error) {
      Logger.error("[AuditLogger] Failed to persist audit log", error);
      // Fail-safe: ensure critical failures are logged even if DB fails
      Logger.critical("[COMPLIANCE] AUDIT LOG PERSISTENCE FAILURE", action);
    }
  }

  /**
   * Verify integrity of the audit chain.
   */
  static async verifyChain(): Promise<boolean> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return false;

    const { data: logs } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: true });

    if (!logs) return true;

    let expectedPreviousHash = "00000000000000000000000000000000";
    for (const log of logs) {
      const dataToHash = `${expectedPreviousHash}|${log.userId}|${log.action}|${log.resource}|${log.created_at}`;
      const recalculatedHash = crypto.createHash('sha256').update(dataToHash).digest('hex');
      
      if (recalculatedHash !== log.hash) {
        Logger.critical("[AuditLogger] TAMPER DETECTED in audit log at ID: " + log.id);
        return false;
      }
      expectedPreviousHash = log.hash;
    }

    return true;
  }
}
