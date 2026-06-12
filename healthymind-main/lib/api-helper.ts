import { NextResponse } from "next/server";
import { AuditService } from "./services/audit.service";
import { Logger } from "./logger";

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    version: string;
    correlationId?: string;
  };
}

/**
 * Standard API Response Wrapper
 */
export class ApiHelper {
  private static VERSION = "v1.0";

  public static success<T>(data: T, status = 200, correlationId?: string) {
    return NextResponse.json<ApiResponse<T>>({
      success: true,
      data,
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.VERSION,
        correlationId
      }
    }, { 
      status,
      headers: correlationId ? { "x-correlation-id": correlationId } : {}
    });
  }

  public static error(message: string, code = "INTERNAL_ERROR", status = 500, details?: any, correlationId?: string) {
    Logger.error(`API Error [${code}]: ${message}`, null, { status, details, correlationId });
    return NextResponse.json<ApiResponse>({
      success: false,
      error: { code, message, details },
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.VERSION,
        correlationId
      }
    }, { 
      status,
      headers: correlationId ? { "x-correlation-id": correlationId } : {}
    });
  }

  /**
   * Unified Error Handler for API Routes
   */
  public static async handle(fn: () => Promise<NextResponse>) {
    try {
      const response = await fn();
      Logger.info(`API Request Successful: ${response.status}`);
      return response;
    } catch (error: any) {
      Logger.error("API Crash Detected", error);
      
      // Log to Audit for critical errors
      await AuditService.log({
        userId: "system",
        tenantId: "system",
        action: "API_CRASH",
        description: error.message || "Unknown API error",
        metadata: { stack: error.stack }
      });

      return this.error(
        error.message || "An unexpected error occurred",
        error.code || "UNKNOWN_ERROR",
        error.status || 500
      );
    }
  }
}
