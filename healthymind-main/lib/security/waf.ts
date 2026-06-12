import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * Web Application Firewall (WAF) Layer
 * Detects SQL injection, XSS, abnormal headers.
 * Maintains IP blacklist and temporary ban system.
 */

// --- Pattern Databases ---
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|EXEC|UNION)\b.*\b(FROM|INTO|TABLE|WHERE|SET)\b)/i,
  /(\b(OR|AND)\b\s+\d+\s*=\s*\d+)/i,
  /(--|;|\/\*|\*\/|xp_|sp_)/i,
  /('.*'?\s*(OR|AND)\s+')/i,
  /(\bUNION\b\s+\bSELECT\b)/i,
  /(WAITFOR\s+DELAY|BENCHMARK\s*\(|SLEEP\s*\()/i,
];

const XSS_PATTERNS = [
  /<script\b[^>]*>([\s\S]*?)<\/script>/gi,
  /javascript\s*:/gi,
  /on(load|error|click|mouseover|submit|focus|blur)\s*=/gi,
  /(<\s*)(iframe|object|embed|link|style|img|svg|form)/gi,
  /eval\s*\(/gi,
  /expression\s*\(/gi,
  /document\.(cookie|location|write)/gi,
  /window\.(location|open)/gi,
];

const SUSPICIOUS_HEADERS = [
  "x-original-url",    // URL rewrite attacks
  "x-rewrite-url",
];

// --- Blacklist & Temp Ban ---
const ipBlacklist = new Set<string>();
const tempBans = new Map<string, { until: number; reason: string }>();
const TEMP_BAN_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function normalizeHost(value: string | null): string | null {
  const rawHost = value?.split(",")[0]?.trim().toLowerCase();
  if (!rawHost) return null;

  try {
    return new URL(`http://${rawHost}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    const firstColon = rawHost.indexOf(":");
    const hasSingleColon = firstColon !== -1 && rawHost.indexOf(":", firstColon + 1) === -1;
    return hasSingleColon ? rawHost.slice(0, firstColon) : rawHost;
  }
}

function hostFromUrlOrHost(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return normalizeHost(value);
  }
}

function isAllowedHost(host: string, allowedHosts: string[]): boolean {
  return allowedHosts.some((allowed) => host === allowed || host.endsWith("." + allowed));
}

export interface WAFResult {
  blocked: boolean;
  reason?: string;
  threatType?: "sql_injection" | "xss" | "suspicious_header" | "blacklisted" | "temp_banned" | "invalid_host";
}

export class WAF {
  /**
   * Inspect request for threats.
   */
  static inspect(request: Request): WAFResult {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const url = request.url;

    // 1. Check blacklist
    if (ipBlacklist.has(ip)) {
      Logger.warn("[WAF] Blocked blacklisted IP", { ip });
      return { blocked: true, reason: "IP blacklisted", threatType: "blacklisted" };
    }

    // 2. Check temp bans
    const ban = tempBans.get(ip);
    if (ban) {
      if (Date.now() < ban.until) {
        return { blocked: true, reason: `Temporarily banned: ${ban.reason}`, threatType: "temp_banned" };
      }
      tempBans.delete(ip); // Ban expired
    }

    // 3. Host Validation (Prevent Host Header Injection / SSR Poisoning)
    if (!this.validateHost(request)) {
      const host = request.headers.get("host");
      const forwardedHost = request.headers.get("x-forwarded-host");
      Logger.warn("[WAF] Invalid Host detected", { ip, host, forwardedHost });
      return { blocked: true, reason: "Invalid host header", threatType: "invalid_host" };
    }

    // 4. Check URL + query params for SQL injection
    if (this.matchesPatterns(decodeURIComponent(url), SQL_INJECTION_PATTERNS)) {
      this.tempBan(ip, "SQL injection attempt in URL");
      return { blocked: true, reason: "SQL injection detected", threatType: "sql_injection" };
    }

    // 5. Check URL for XSS
    if (this.matchesPatterns(decodeURIComponent(url), XSS_PATTERNS)) {
      this.tempBan(ip, "XSS attempt in URL");
      return { blocked: true, reason: "XSS payload detected", threatType: "xss" };
    }

    // 6. Check suspicious headers
    for (const header of SUSPICIOUS_HEADERS) {
      if (request.headers.get(header)) {
        Logger.warn(`[WAF] Suspicious header detected: ${header}`, { ip });
        return { blocked: true, reason: `Suspicious header: ${header}`, threatType: "suspicious_header" };
      }
    }

    return { blocked: false };
  }

  /**
   * Secure Host Validation
   * Ensures the request is targeting a trusted domain.
   */
  private static validateHost(request: Request): boolean {
    const host = normalizeHost(request.headers.get("host"));
    const forwardedHost = normalizeHost(request.headers.get("x-forwarded-host"));
    
    // Skip host validation in development if desired, but keep it for production hardening
    const configuredHosts = (env.ALLOWED_HOSTS || "localhost")
      .toLowerCase()
      .split(",")
      .map((h: string) => normalizeHost(h))
      .filter((h: string | null): h is string => Boolean(h));

    const derivedHosts = [
      hostFromUrlOrHost(env.NEXT_PUBLIC_APP_URL),
      hostFromUrlOrHost(env.VERCEL_URL),
      "healtyprod.vercel.app", // Explicitly allow the production domain
    ].filter((h): h is string => Boolean(h));

    const allowedHosts = Array.from(new Set([...configuredHosts, ...derivedHosts]));

    // If we're on localhost, allow it
    if (host === "localhost" || host === "127.0.0.1") return true;

    // Priority 1: Validate x-forwarded-host if present (Trust the proxy)
    if (forwardedHost) {
      return isAllowedHost(forwardedHost, allowedHosts);
    }

    // Priority 2: Validate the direct host header
    if (host) {
      return isAllowedHost(host, allowedHosts);
    }

    return false;
  }

  /**
   * Inspect a request body for threats (call after parsing JSON).
   */
  static inspectBody(body: string, ip: string): WAFResult {
    if (this.matchesPatterns(body, SQL_INJECTION_PATTERNS)) {
      this.tempBan(ip, "SQL injection in body");
      return { blocked: true, reason: "SQL injection in request body", threatType: "sql_injection" };
    }
    if (this.matchesPatterns(body, XSS_PATTERNS)) {
      this.tempBan(ip, "XSS in body");
      return { blocked: true, reason: "XSS in request body", threatType: "xss" };
    }
    return { blocked: false };
  }

  /**
   * Permanently blacklist an IP.
   */
  static blacklistIP(ip: string): void {
    ipBlacklist.add(ip);
    Logger.warn(`[WAF] IP permanently blacklisted: ${ip}`);
  }

  /**
   * Temporarily ban an IP.
   */
  static tempBan(ip: string, reason: string, durationMs: number = TEMP_BAN_DURATION_MS): void {
    tempBans.set(ip, { until: Date.now() + durationMs, reason });
    Logger.warn(`[WAF] IP temporarily banned: ${ip} — ${reason}`);
  }

  /**
   * Remove an IP from blacklist.
   */
  static unblacklistIP(ip: string): void {
    ipBlacklist.delete(ip);
  }

  private static matchesPatterns(input: string, patterns: RegExp[]): boolean {
    return patterns.some((p) => p.test(input));
  }
}
