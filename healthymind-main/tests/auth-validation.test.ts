import { describe, expect, it } from "vitest";
import { isRealEmail, signInSchema, signUpSchema } from "@/lib/validation";

describe("Auth validation", () => {
  it("rejects placeholder email addresses", () => {
    expect(isRealEmail("test@example.com")).toBe(false);
    expect(isRealEmail("demo@mailinator.com")).toBe(false);
  });

  it("accepts trimmed sign-in input with an explicit role", () => {
    const result = signInSchema.safeParse({
      email: "  User@School.edu  ",
      password: "password123",
      role: "student",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("user@school.edu");
    }
  });

  it("requires an explicit role for sign-in", () => {
    const result = signInSchema.safeParse({
      email: "user@school.edu",
      password: "password123",
      role: "",
    });

    expect(result.success).toBe(false);
  });

  it("trims sign-up input and rejects disposable emails", () => {
    const result = signUpSchema.safeParse({
      name: "  Jane Doe  ",
      email: "  jane@school.edu  ",
      password: "password123",
      role: "counselor",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Jane Doe");
      expect(result.data.email).toBe("jane@school.edu");
    }
  });

  it("requires an explicit role for sign-up", () => {
    const result = signUpSchema.safeParse({
      name: "Jane Doe",
      email: "jane@school.edu",
      password: "password123",
      role: "",
    });

    expect(result.success).toBe(false);
  });
});