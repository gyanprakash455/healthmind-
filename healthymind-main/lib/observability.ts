import { Logger } from "@/lib/logger";
import { AsyncLocalStorage } from "async_hooks";

/**
 * PHASE 3 — COMPLETE OBSERVABILITY & TRACE CONTINUITY
 * Implements W3C TraceContext and distributed tracing across async boundaries.
 */

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  correlationId: string;
  tenantId?: string;
  userId?: string;
  workflowId?: string;
}

const traceStorage = new AsyncLocalStorage<TraceContext>();

export function getTraceContext(): TraceContext | undefined {
  return traceStorage.getStore();
}

/**
 * Run a function within a trace context.
 * Propagates trace information to all downstream calls.
 */
export function withTrace<T>(context: TraceContext, fn: () => T): T {
  return traceStorage.run(context, fn);
}

/**
 * Generate a new trace context or extend an existing one.
 */
export function createTraceContext(overrides?: Partial<TraceContext>): TraceContext {
  const parent = getTraceContext();
  return {
    traceId: parent?.traceId || overrides?.traceId || crypto.randomUUID(),
    spanId: crypto.randomUUID().slice(0, 8),
    parentSpanId: parent?.spanId,
    correlationId: parent?.correlationId || overrides?.correlationId || crypto.randomUUID(),
    tenantId: parent?.tenantId || overrides?.tenantId,
    userId: parent?.userId || overrides?.userId,
    workflowId: parent?.workflowId || overrides?.workflowId,
  };
}

/**
 * Formats context into W3C Traceparent header format.
 * version-traceid-spanid-flags (00-4bf960698b2974393a719273445e03ac-00f067aa0ba902b7-01)
 */
export function getW3CTraceparent(ctx?: TraceContext): string {
  const c = ctx || getTraceContext();
  if (!c) return "";
  return `00-${c.traceId.replace(/-/g, "")}-${c.spanId}-01`;
}

export function captureError(error: unknown, context?: Record<string, unknown>) {
  const ctx = getTraceContext();
  const errorId = crypto.randomUUID();
  Logger.error(`[Observability] Error ID: ${errorId}`, error as Error, { 
    ...ctx,
    ...context, 
    timestamp: new Date().toISOString() 
  });
  return errorId;
}

export function logMetric(name: string, value: number, tags?: Record<string, string>) {
  const ctx = getTraceContext();
  Logger.monitor(name, value, { ...ctx, ...tags });
}

export async function traceSpan<T>(name: string, fn: () => Promise<T>, tags?: Record<string, string>): Promise<T> {
  const ctx = createTraceContext();
  
  return withTrace(ctx, async () => {
    Logger.debug(`[Trace] Starting: ${name}`, { ...ctx, ...tags });
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      Logger.debug(`[Trace] Completed: ${name}`, { 
        ...ctx, 
        duration: `${duration.toFixed(2)}ms`, 
        ...tags 
      });
      return result;
    } catch (error) {
      Logger.error(`[Trace] Failed: ${name}`, error as Error, { ...ctx, ...tags });
      throw error;
    }
  });
}

export const SLO_THRESHOLDS = {
  API_LATENCY_P95_MS: 500,
  AI_LATENCY_P95_MS: 2000,
  ERROR_RATE_PERCENT: 0.5,
  AVAILABILITY_PERCENT: 99.9
};

import { AutoRemediation } from "./sre/auto-remediation";

export function checkSLOViolations(metricName: string, value: number) {
  const threshold = (SLO_THRESHOLDS as any)[metricName];
  if (!threshold) return { violated: false };

  const violated = metricName.includes('LATENCY') || metricName.includes('RATE') 
    ? value > threshold 
    : value < threshold;

  if (violated) {
    Logger.warn(`[SLO] VIOLATION: ${metricName} is ${value} (Threshold: ${threshold})`);
    AutoRemediation.triggerBySLO(metricName, value, threshold);
  }

  return { violated, threshold, current: value };
}

export function getCorrelationId() {
  return getTraceContext()?.correlationId || crypto.randomUUID();
}
