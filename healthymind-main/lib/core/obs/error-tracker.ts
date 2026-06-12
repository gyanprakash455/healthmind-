import { Logger, LogContext } from "@/lib/logger";
import { NextResponse } from "next/server";
import { AuditService } from "@/lib/services/audit.service";

export interface ErrorReport {
  message: string;
  code: string;
  stack?: string;
  requestPayload?: any;
  userContext?: {
    userId?: string;
    tenantId?: string;
    role?: string;
  };
  requestId?: string;
  url?: string;
  method?: string;
}

/**
 * Enterprise Error Tracker
 * Captures, structures, and persists error reports for all API failures.
 */
export class ErrorTracker {
  private static errorBuffer: ErrorReport[] = [];
  private static readonly BUFFER_FLUSH_SIZE = 50;

  /**
   * Capture and log an error with full context.
   */
  public static capture(error: unknown, context?: Partial<ErrorReport>): ErrorReport {
    const err = error instanceof Error ? error : new Error(String(error));
    
    const report: ErrorReport = {
      message: err.message,
      code: (error as any)?.code || "UNKNOWN_ERROR",
      stack: err.stack,
      ...context,
    };

    Logger.error(`[ErrorTracker] ${report.code}: ${report.message}`, err, {
      requestId: report.requestId,
      userId: report.userContext?.userId,
      tenantId: report.userContext?.tenantId,
      url: report.url,
      method: report.method,
    } as LogContext);

    // Buffer for batch persistence
    this.errorBuffer.push(report);
    if (this.errorBuffer.length >= this.BUFFER_FLUSH_SIZE) {
      this.flush();
    }

    return report;
  }

  /**
   * Wraps an API handler with automatic error tracking.
   */
  public static wrapHandler(
    handler: (req: Request) => Promise<NextResponse>,
    routeContext?: { routeName: string }
  ) {
    return async (req: Request): Promise<NextResponse> => {
      const requestId = req.headers.get("x-correlation-id") || crypto.randomUUID();
      const start = Date.now();

      try {
        const response = await handler(req);
        const duration = Date.now() - start;
        Logger.info(`[API] ${routeContext?.routeName || req.url} completed in ${duration}ms`, { requestId });
        return response;
      } catch (error: any) {
        const duration = Date.now() - start;
        
        let requestPayload: any;
        try {
          requestPayload = await req.clone().json();
        } catch {
          requestPayload = "[unable to parse]";
        }

        const report = this.capture(error, {
          requestId,
          url: req.url,
          method: req.method,
          requestPayload,
        });

        // Attempt audit log for critical errors
        try {
          await AuditService.log({
            userId: "system",
            tenantId: "system",
            action: "API_ERROR",
            description: `${report.code}: ${report.message}`,
            metadata: { requestId, duration, url: req.url },
          });
        } catch {
          // Swallow audit failures to prevent cascading errors
        }

        return NextResponse.json(
          { error: report.message, code: report.code, requestId },
          { status: (error as any).status || 500 }
        );
      }
    };
  }

  /**
   * Flush error buffer (in production, send to Sentry/Datadog/CloudWatch).
   */
  private static flush() {
    if (this.errorBuffer.length === 0) return;
    Logger.info(`[ErrorTracker] Flushing ${this.errorBuffer.length} error reports`);
    // In production: await fetch(SENTRY_INGEST_URL, { body: JSON.stringify(this.errorBuffer) })
    this.errorBuffer = [];
  }
}
