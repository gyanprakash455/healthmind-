import { describe, it, expect } from "vitest";
import { WAF } from "@/lib/security/waf";

describe("WAF", () => {
  function makeRequest(url: string, headers: Record<string, string> = {}): Request {
    return new Request(url, { headers });
  }

  it("should allow clean requests", () => {
    const req = makeRequest("https://app.test/api/mood", { "x-forwarded-for": "1.1.1.1" });
    expect(WAF.inspect(req).blocked).toBe(false);
  });

  it("should block SQL injection in URL", () => {
    const req = makeRequest("https://app.test/api/users?id=1 OR 1=1", { "x-forwarded-for": "2.2.2.2" });
    const result = WAF.inspect(req);
    expect(result.blocked).toBe(true);
    expect(result.threatType).toBe("sql_injection");
  });

  it("should block XSS in URL", () => {
    const req = makeRequest("https://app.test/search?q=<script>alert(1)</script>", { "x-forwarded-for": "3.3.3.3" });
    const result = WAF.inspect(req);
    expect(result.blocked).toBe(true);
    expect(result.threatType).toBe("xss");
  });

  it("should block suspicious headers", () => {
    const req = makeRequest("https://app.test/api/mood", { "x-original-url": "/admin", "x-forwarded-for": "4.4.4.4" });
    const result = WAF.inspect(req);
    expect(result.blocked).toBe(true);
    expect(result.threatType).toBe("suspicious_header");
  });

  it("should block blacklisted IPs", () => {
    WAF.blacklistIP("192.168.1.100");
    const req = makeRequest("https://app.test/api/mood", { "x-forwarded-for": "192.168.1.100" });
    expect(WAF.inspect(req).blocked).toBe(true);
    WAF.unblacklistIP("192.168.1.100");
  });

  it("should detect SQL injection in body", () => {
    const result = WAF.inspectBody("SELECT * FROM users WHERE id = 1 OR 1=1", "5.5.5.5");
    expect(result.blocked).toBe(true);
  });
});

