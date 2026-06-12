import { Logger } from "@/lib/logger";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Multi-Tenant Query Guard
 * Ensures every query includes tenantId and prevents cross-tenant data access.
 */

export class TenantGuard {
  /**
   * Extracts tenant context from the cryptographically verified Supabase session.
   * Headers are used only for verification, not as authority.
   */
  static async getContext() {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { tenantId: null, userId: null };

    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user;

    // Source of Truth: app_metadata injected by Supabase auth
    const sessionTenantId = user?.app_metadata?.tenant_id as string | undefined;
    const sessionUserId = user?.id;

    let tenantId: string | null = sessionTenantId || null;
    if (!tenantId && sessionUserId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("institution_id")
        .eq("id", sessionUserId)
        .maybeSingle();
      if (profile?.institution_id) tenantId = profile.institution_id;
    }

    // Verification Layer: Ensure headers match session truth
    const headerList = await headers();
    const headerTenantId = headerList.get("x-tenant-id");

    if (headerTenantId && tenantId && headerTenantId !== tenantId) {
      Logger.error("[TenantGuard] Security Violation: Header/Session tenant mismatch", {
        header: headerTenantId,
        session: sessionTenantId
      });
      return { tenantId: null, userId: null };
    }

    return {
      tenantId,
      userId: sessionUserId || null,
    };
  }

  /**
   * High-level helper for API routes to get the current tenant context.
   * Throws if context is missing (Fail Closed).
   */
  static async fromSession() {
    const context = await this.getContext();
    if (!context.tenantId) {
      throw new Error("[TenantGuard] Unauthorized: Missing or invalid tenant context");
    }
    return context;
  }

  /**
   * Validates that user belongs to the tenant they're trying to access.
   */
  static validate(userTenantId: string, requestedTenantId: string): { valid: boolean; error?: string } {
    if (!userTenantId || !requestedTenantId) {
      return { valid: false, error: "Missing tenant context" };
    }

    if (userTenantId !== requestedTenantId) {
      Logger.error("[TenantGuard] Cross-tenant access attempt blocked", {
        userTenantId,
        requestedTenantId,
      });
      return { valid: false, error: "Cross-tenant access denied" };
    }

    return { valid: true };
  }

  /**
   * Strict enforcement helper. Throws if access is invalid.
   */
  static assertTenantAccess(userTenantId: string, requestedTenantId: string): void {
    const { valid, error } = this.validate(userTenantId, requestedTenantId);
    if (!valid) {
      throw new Error(`[Security] ${error}`);
    }
  }

  /**
   * Boolean-only validator for resource access.
   */
  static validateResourceAccess(userTenantId: string, requestedTenantId: string): boolean {
    return this.validate(userTenantId, requestedTenantId).valid;
  }

  /**
   * Builds a tenant-scoped WHERE clause for Supabase queries.
   */
  static scopedQuery(tenantId: string): { tenant_id: string } {
    if (!tenantId) {
      throw new Error("[TenantGuard] Cannot build scoped query without tenantId");
    }
    return { tenant_id: tenantId };
  }
}

