import { describe, it, expect } from "vitest";
import { authorize } from "@/lib/auth/authorize";
import type { UserContext } from "@/lib/auth/authorize";

describe("authorize()", () => {
  const adminUser: UserContext = { id: "u1", role: "admin", tenantId: "t1" };
  const counselorUser: UserContext = { id: "u2", role: "counselor", tenantId: "t1" };
  const studentUser: UserContext = { id: "u3", role: "student", tenantId: "t1" };

  it("should allow admin to access admin-only routes", () => {
    const result = authorize(adminUser, "admin");
    expect(result.success).toBe(true);
  });

  it("should deny student from admin-only routes", () => {
    const result = authorize(studentUser, "admin");
    expect(result.success).toBe(false);
  });

  it("should allow multiple roles", () => {
    const result = authorize(counselorUser, ["admin", "counselor"]);
    expect(result.success).toBe(true);
  });

  it("should reject null user", () => {
    const result = authorize(null, "admin");
    expect(result.success).toBe(false);
  });

  it("should reject cross-tenant resource access", () => {
    const result = authorize(adminUser, "admin", { tenantId: "t2" });
    expect(result.success).toBe(false);
  });

  it("should allow same-tenant resource access", () => {
    const result = authorize(adminUser, "admin", { tenantId: "t1" });
    expect(result.success).toBe(true);
  });
});
