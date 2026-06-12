import { describe, it, expect } from "vitest";
import { AbuseDetection } from "@/lib/security/abuse-detection";

describe("AbuseDetection", () => {
  describe("Login lockout", () => {
    it("should allow login attempts below threshold", () => {
      const result = AbuseDetection.recordFailedLogin("test-lock-1@test.com", "10.0.0.1");
      expect(result.locked).toBe(false);
      expect(result.attemptsRemaining).toBeGreaterThan(0);
    });

    it("should lock account after threshold exceeded", () => {
      const email = "lockout-test@test.com";
      for (let i = 0; i < 4; i++) {
        AbuseDetection.recordFailedLogin(email, "10.0.0.2");
      }
      const result = AbuseDetection.recordFailedLogin(email, "10.0.0.2");
      expect(result.locked).toBe(true);
      expect(result.attemptsRemaining).toBe(0);
    });

    it("should report locked status", () => {
      expect(AbuseDetection.isAccountLocked("lockout-test@test.com")).toBe(true);
    });

    it("should reset on successful login", () => {
      const email = "reset-test@test.com";
      AbuseDetection.recordFailedLogin(email, "10.0.0.3");
      AbuseDetection.recordSuccessfulLogin(email);
      expect(AbuseDetection.isAccountLocked(email)).toBe(false);
    });
  });

  describe("API spike detection", () => {
    it("should not throttle normal usage", () => {
      const result = AbuseDetection.trackAPIUsage("10.0.0.50");
      expect(result.throttled).toBe(false);
    });
  });
});
