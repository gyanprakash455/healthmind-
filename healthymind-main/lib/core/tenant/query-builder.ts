import { SupabaseClient } from "@supabase/supabase-js";
import { TenantContext } from "@/lib/security/tenant-context";
import { Logger } from "@/lib/logger";

/**
 * TenantQueryBuilder
 * Hardens multi-tenant isolation by automatically injecting institution_id filters.
 * Resolves Phase 3 performance hotspots by making RLS filters explicit.
 */
export class TenantQueryBuilder {
  /**
   * Create a tenant-isolated query for a table.
   */
  public static async from<T = any>(
    supabase: SupabaseClient,
    table: string,
    institutionIdKey: string = "institution_id"
  ) {
    const institutionId = TenantContext.getTenantId();
    
    Logger.debug(`[TenantQuery] Building isolated query for ${table}`, { 
      institutionId,
      table 
    });

    return supabase
      .from(table)
      .select("*")
      .eq(institutionIdKey, institutionId);
  }

  /**
   * Securely execute a tenant-isolated mutation.
   */
  public static async insert<T = any>(
    supabase: SupabaseClient,
    table: string,
    data: any,
    institutionIdKey: string = "institution_id"
  ) {
    const institutionId = TenantContext.getTenantId();
    
    // Inject tenant ID into data to ensure write isolation
    const isolatedData = {
      ...data,
      [institutionIdKey]: institutionId
    };

    return supabase
      .from(table)
      .insert(isolatedData);
  }
}
