import { ApiHelper } from "@/lib/api-helper";

export type Role = "admin" | "counselor" | "student" | "parent";

export interface UserContext {
  id: string;
  role: Role;
  tenantId: string;
}

export interface ResourceContext {
  tenantId: string;
}

/**
 * Enterprise RBAC Authorization Guard
 */
export function authorize(
  user: UserContext | null,
  requiredRoles: Role | Role[],
  resource?: ResourceContext
): { success: boolean; response?: any } {
  if (!user) {
    return {
      success: false,
      response: ApiHelper.error("Unauthorized: Missing user context", "UNAUTHORIZED", 401)
    };
  }

  // 1. Check Roles
  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  if (!roles.includes(user.role)) {
    return {
      success: false,
      response: ApiHelper.error(`Forbidden: Requires role(s) ${roles.join(", ")}`, "FORBIDDEN", 403)
    };
  }

  // 2. Validate Tenant Ownership (Isolation)
  if (resource) {
    // Admins might have cross-tenant access, but typically multi-tenant isolation is strict.
    // We enforce absolute tenant boundary unless specifically overridden (e.g., SuperAdmin).
    if (user.tenantId !== resource.tenantId) {
      return {
        success: false,
        response: ApiHelper.error("Forbidden: Tenant mismatch. You cannot access this resource.", "TENANT_MISMATCH", 403)
      };
    }
  }

  return { success: true };
}
