import { describe, it, expect } from "vitest";
import { TenantGuard } from "@/lib/security/tenant-guard";

describe("TenantGuard", () => {
  describe("validate()", () => {
    it("should allow access when tenants match", () => {
      const result = TenantGuard.validate("t1", "t1");
      expect(result.valid).toBe(true);
    });

    it("should deny access when tenants differ", () => {
      const result = TenantGuard.validate("t1", "t2");
      expect(result.valid).toBe(false);
      expect(result.error).toContain("Cross-tenant");
    });

    it("should deny access when tenant IDs are empty", () => {
      const result = TenantGuard.validate("", "t1");
      expect(result.valid).toBe(false);
    });
  });

  describe("scopedQuery()", () => {
    it("should return scoped filter", () => {
      const filter = TenantGuard.scopedQuery("t1");
      expect(filter).toEqual({ tenant_id: "t1" });
    });

    it("should throw for missing tenantId", () => {
      expect(() => TenantGuard.scopedQuery("")).toThrow();
    });
  });

  describe("validateResourceAccess()", () => {
    it("should return true for matching tenants", () => {
      expect(TenantGuard.validateResourceAccess("t1", "t1")).toBe(true);
    });

    it("should return false for mismatched tenants", () => {
      expect(TenantGuard.validateResourceAccess("t1", "t2")).toBe(false);
    });
  });
});
