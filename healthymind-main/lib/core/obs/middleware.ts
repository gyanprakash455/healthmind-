import { NextResponse, type NextRequest } from "next/server";
import { Logger } from "./logger";
import { trackApiRequest } from "./metrics";

/**
 * Observability Middleware
 * Injects correlationId and tracks request latency.
 */
export function obsMiddleware(request: NextRequest) {
  const start = Date.now();
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  
  const response = NextResponse.next();
  response.headers.set("x-correlation-id", correlationId);

  const duration = Date.now() - start;
  
  // Track metrics
  trackApiRequest(request.nextUrl.pathname, request.method, response.status, duration);

  Logger.info(`[API] ${request.method} ${request.nextUrl.pathname}`, {
    correlationId,
    durationMs: duration,
    status: response.status,
    ip: request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown"
  });

  return response;
}
