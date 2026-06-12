import { NextResponse } from "next/server";
import { ZodType } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { ApiHelper } from "./api-helper";
export { ApiHelper };
import { env } from "@/lib/env";
import { TenantContext } from "./security/tenant-context";
import { getCurrentUser } from "./auth/session";
import { getCorrelationId } from "./observability";

type GuardOptions<T> = {
  request: Request;
  schema?: ZodType<T>;
  rateLimit?: { keyPrefix: string; limit?: number; windowMs?: number };
};

export async function withApiGuard<T>(options: GuardOptions<T>): Promise<
  | { ok: false; response: NextResponse; correlationId?: string }
  | { ok: true; data: T; correlationId?: string }
> {
  const { request, schema, rateLimit } = options;
  const correlationId = request.headers.get("x-correlation-id") || undefined;

  if (rateLimit) {
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    const limit = rateLimit.limit ?? env.RATE_LIMIT_DEFAULT_MAX;
    const windowMs = rateLimit.windowMs ?? env.RATE_LIMIT_DEFAULT_WINDOW_MS;
    const result = checkRateLimit(`${rateLimit.keyPrefix}:${ip}`, limit, windowMs);
    if (!result.ok) {
      return {
        ok: false,
        response: ApiHelper.error("Rate limit exceeded. Try again shortly.", "RATE_LIMIT_EXCEEDED", 429, null, correlationId),
      };
    }
  }

  if (!schema) return { ok: true, data: undefined as any, correlationId };

  try {
    const payload = await request.json();
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        response: ApiHelper.error("Validation failed", "BAD_REQUEST", 400, parsed.error.flatten(), correlationId),
      };
    }
    return { ok: true, data: parsed.data as T, correlationId };
  } catch {
    return {
      ok: false,
      response: ApiHelper.error("Invalid JSON payload.", "INVALID_JSON", 400, null, correlationId),
    };
  }
}

/**
 * Higher-order function to wrap an API handler in a TenantContext.
 * Ensures all downstream logic (services, events, repositories) has access to tenant identity.
 */
export async function withContext(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    
    return await TenantContext.run({
      tenantId: user.institutionId || "system",
      userId: user.id,
      role: user.role
    }, fn);
  } catch (error) {
    return handleApiError(error);
  }
}

export function handleApiError(error: unknown) {
  console.error("[API Error]", error);
  const message = error instanceof Error ? error.message : "Unexpected server error";
  return ApiHelper.error(message, "INTERNAL_SERVER_ERROR", 500);
}

export function apiResponse<T>(data: T, status: number = 200) {
  return ApiHelper.success(data, status);
}

export function apiError(message: string, status: number = 400) {
  return ApiHelper.error(message, "BAD_REQUEST", status);
}
