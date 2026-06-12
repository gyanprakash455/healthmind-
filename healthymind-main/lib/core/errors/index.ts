import { Logger } from "../obs/logger";

export type ErrorSeverity = "info" | "warning" | "error" | "critical";

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly severity: ErrorSeverity;
  public readonly retryable: boolean;
  public readonly correlationId?: string;

  constructor(
    message: string,
    code: string,
    statusCode: number = 500,
    retryable: boolean = false,
    severity: ErrorSeverity = "error",
    correlationId?: string
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.retryable = retryable;
    this.severity = severity;
    this.correlationId = correlationId;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class RetryableError extends AppError {
  constructor(message: string, code: string = "RETRYABLE_ERROR", correlationId?: string) {
    super(message, code, 503, true, "warning", correlationId);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, correlationId?: string) {
    super(message, "VALIDATION_ERROR", 400, false, "info", correlationId);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Unauthorized", correlationId?: string) {
    super(message, "UNAUTHORIZED", 401, false, "warning", correlationId);
  }
}

export function handleError(error: unknown, correlationId?: string) {
  if (error instanceof AppError) {
    const logCtx = {
      code: error.code,
      statusCode: error.statusCode,
      retryable: error.retryable,
      correlationId: error.correlationId || correlationId
    };
    
    if (error.severity === "critical" || error.severity === "error") {
      Logger.error(`[Error] ${error.message}`, error, logCtx);
    } else if (error.severity === "warning") {
      Logger.warn(`[Warning] ${error.message}`, logCtx);
    } else {
      Logger.info(`[Info] ${error.message}`, logCtx);
    }
    
    return {
      message: error.message,
      code: error.code,
      statusCode: error.statusCode
    };
  }

  // Unhandled/Unknown errors
  let errorMessage = "Unknown error";
  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "object" && error !== null) {
    errorMessage = (error as any).message || JSON.stringify(error);
  } else {
    errorMessage = String(error);
  }

  Logger.error("[Unhandled Error]", error instanceof Error ? error : new Error(errorMessage), {
    correlationId
  });

  return {
    message: "Internal Server Error",
    code: "INTERNAL_ERROR",
    statusCode: 500
  };
}
