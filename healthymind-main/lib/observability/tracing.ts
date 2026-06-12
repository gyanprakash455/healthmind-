import { Logger } from "@/lib/logger";
import { TenantContext } from "@/lib/security/tenant-context";

/**
 * Enterprise Tracing Infrastructure
 * Implements W3C TraceContext standards for distributed correlation.
 * Resolves Phase 5 requirements for standardized observability.
 */

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  correlationId: string;
}

export class Tracer {
  /**
   * Generates a W3C-compliant Trace ID (128-bit hex string).
   */
  private static generateTraceId(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Generates a W3C-compliant Span ID (64-bit hex string).
   */
  private static generateSpanId(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Traces an asynchronous operation with full context propagation.
   */
  public static async trace<T>(
    name: string,
    fn: (ctx: TraceContext) => Promise<T>,
    parentCtx?: TraceContext
  ): Promise<T> {
    const ctx: TraceContext = {
      traceId: parentCtx?.traceId || this.generateTraceId(),
      spanId: this.generateSpanId(),
      parentSpanId: parentCtx?.spanId,
      correlationId: parentCtx?.correlationId || crypto.randomUUID(),
    };

    const tenantId = TenantContext.getSession()?.tenantId || "system";
    
    Logger.info(`[Trace] Start: ${name}`, {
      traceId: ctx.traceId,
      spanId: ctx.spanId,
      correlationId: ctx.correlationId,
      tenantId
    });

    const start = performance.now();
    try {
      const result = await fn(ctx);
      const duration = performance.now() - start;
      
      Logger.info(`[Trace] Success: ${name}`, {
        traceId: ctx.traceId,
        durationMs: duration.toFixed(3),
        tenantId
      });
      
      return result;
    } catch (error) {
      Logger.error(`[Trace] Error: ${name}`, error, {
        traceId: ctx.traceId,
        spanId: ctx.spanId,
        tenantId
      });
      throw error;
    }
  }
}
