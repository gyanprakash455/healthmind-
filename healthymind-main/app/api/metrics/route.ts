import { NextResponse } from "next/server";
import { metrics } from "@/lib/core/obs/metrics";

/**
 * /api/metrics — Prometheus-compatible metrics endpoint
 * Exposes request latency, error rates, throughput counters.
 */
export async function GET() {
  const output = metrics.expose();

  return new NextResponse(output, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-store",
    },
  });
}
