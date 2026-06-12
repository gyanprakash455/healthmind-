import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ResilientRedis } from "@/lib/cache/resilient-redis";
import { Logger } from "@/lib/logger";

/**
 * PHASE 7 — Enterprise Health Validation
 * Performs a comprehensive check of all critical runtime dependencies.
 * Used by CI/CD and production monitoring to verify release stability.
 */

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  const results = {
    status: "ok",
    timestamp: new Date().toISOString(),
    latency_ms: 0,
    services: {
      database: { status: "pending", latency: 0 },
      redis: { status: "pending", latency: 0 },
      auth: { status: "pending" },
    }
  };

  try {
    // 1. Check Database (Supabase)
    const dbStart = Date.now();
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from("institutions").select("id").limit(1).maybeSingle();
      results.services.database.status = error ? "degraded" : "ok";
      results.services.database.latency = Date.now() - dbStart;
    } else {
      results.services.database.status = "unconfigured";
    }

    // 2. Check Redis (ResilientRedis)
    const redisStart = Date.now();
    try {
      await ResilientRedis.set("health-check", "ok", 10);
      const val = await ResilientRedis.get("health-check", true);
      results.services.redis.status = val === "ok" ? "ok" : "degraded";
    } catch (e) {
      results.services.redis.status = "down";
    }
    results.services.redis.latency = Date.now() - redisStart;

    // 3. Check Auth (Authoritative Session Check)
    try {
       const { data: { user } } = await (await createSupabaseServerClient())!.auth.getUser();
       results.services.auth.status = "ok";
    } catch (e) {
       results.services.auth.status = "degraded";
    }

    // Aggregate status
    const allOk = Object.values(results.services).every(s => s.status === "ok");
    results.status = allOk ? "ok" : "degraded";
    results.latency_ms = Date.now() - startTime;

    return NextResponse.json(results, { status: allOk ? 200 : 503 });
  } catch (error) {
    Logger.error("[Health] Critical failure during health check", error);
    return NextResponse.json({ 
      status: "fail", 
      error: "Internal health check orchestration failure" 
    }, { status: 500 });
  }
}
