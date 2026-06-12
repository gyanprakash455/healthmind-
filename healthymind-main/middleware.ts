import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { WAF } from "@/lib/security/waf";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { metrics } from "@/lib/core/obs/metrics";

/**
 * PHASE 8 — ENTERPRISE MIDDLEWARE GOVERNANCE
 *
 * ARCHITECTURAL RULES (ENFORCED):
 * ─────────────────────────────
 * 1. ONLY orchestrate security and auth refresh.
 * 2. NEVER query the database or execute business logic.
 * 3. NEVER initialize feature-specific state or analytics.
 * 4. MAINTAIN statelessness for Edge-runtime compatibility.
 * 
 * EXECUTION ORDER:
 * 1. WAF Inspection
 * 2. Distributed Rate Limiting
 * 3. Auth Session Refresh
 * 4. Security Header Injection
 * 5. Observability Instrumentation
 */

const PUBLIC_ROUTE_PREFIXES = [
  "/auth",
  "/pricing",
  "/features",
  "/for-students",
  "/for-universities",
  "/enterprise",
  "/how-it-works",
  "/faq",
  "/contact",
  "/about",
  "/privacy",
  "/terms",
  "/safety",
  "/status",
  "/unauthorized",
  "/offline",
];

function isPublicRoute(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const start = Date.now();

  // ── FAST EXIT 1: Prefetch requests bypass all middleware logic
  if (
    request.headers.get("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch"
  ) {
    return NextResponse.next();
  }

  // ── STEP 1: WAF Inspection (Edge-Safe)
  const wafResult = WAF.inspect(request);
  if (wafResult.blocked) {
    metrics.inc("waf_blocks_total", { reason: wafResult.threatType || "unknown" });
    return new NextResponse("Security Policy Violation", { status: 403 });
  }

  // ── STEP 2: Distributed Rate Limiting (Redis-backed, IP-based)
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rateLimit = await checkRateLimit(ip);
  if (!rateLimit.success) {
    metrics.inc("rate_limit_blocks_total", { scope: "ip" });
    return new NextResponse("Too Many Requests", { 
      status: 429,
      headers: {
        "Retry-After": "60",
        "X-RateLimit-Limit": rateLimit.limit.toString(),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": rateLimit.reset.toString()
      }
    });
  }

  // ── FAST EXIT 2: All API routes bypass auth middleware (handled in handlers)
  if (pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  // ── STEP 3: Initialize edge-safe Supabase client & Refresh Session
  let response = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // ── STEP 4: Binary route protection
  const isPublic = isPublicRoute(pathname);

  if (!user && !isPublic) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/sign-in";
    loginUrl.searchParams.set("redirectTo", pathname);
    
    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value);
    });
    return redirectResponse;
  }

  // ── STEP 5: RBAC Enforcement
  if (user) {
    // Role is reliably set during sign-in/sign-up in the 'mindcampus-role' cookie
    const roleCookie = request.cookies.get("mindcampus-role")?.value;
    // Fallback to app_metadata if cookie is missing, then default to "student"
    const role = roleCookie || user.app_metadata?.role || "student";
    
    if (pathname.startsWith("/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
    
    if (pathname.startsWith("/counselor") && (role !== "counselor" && role !== "admin")) {
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  if (user && pathname.startsWith("/auth") && pathname !== "/auth/callback") {
    const roleCookie = request.cookies.get("mindcampus-role")?.value;
    const role = roleCookie || user.app_metadata?.role || "student";
    
    let destination = "/dashboard";
    if (role === "counselor") destination = "/counselor";
    if (role === "admin") destination = "/admin";
    
    const targetUrl = new URL(destination, request.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value);
    });
    return redirectResponse;
  }

  // ── STEP 5: Inject Enterprise Security Layer (Stage 1: CSP)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseHost = supabaseUrl ? new URL(supabaseUrl).host : "";
  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.unsplash.com " + (supabaseHost ? `https://${supabaseHost}` : ""),
    "font-src 'self' data:",
    "connect-src 'self' " + (supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : ""),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", cspDirectives);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // ── STEP 6: Observability Instrumentation
  const duration = Date.now() - start;
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  response.headers.set("x-correlation-id", correlationId);
  response.headers.set("x-middleware-duration", duration.toString());
  
  metrics.inc("middleware_requests_total", { pathname, status: response.status });
  metrics.observe("middleware_latency_ms", duration, { pathname });

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|manifest\\.json|manifest\\.webmanifest|icon\\.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf|eot|mp4|mp3|icon|txt|xml|map)$).*)",
  ],
};
