/**
 * Production Logger
 * Structured logging for requests, errors, and system events.
 */
export interface LogContext {
  userId?: string;
  tenantId?: string;
  requestId?: string;
  [key: string]: any;
}

export class Logger {
  private static readonly SENSITIVE_KEYS = ["password", "token", "key", "secret", "cvv"];

  public static debug(message: string, context?: LogContext) {
    if (process.env.NODE_ENV !== "production") {
      console.log(this.formatLog("debug", message, context));
    }
  }

  private static formatLog(level: string, message: string, context?: LogContext, error?: any) {
    const safeContext = context ? { ...context } : {};
    this.SENSITIVE_KEYS.forEach(key => delete safeContext[key]);

    return JSON.stringify({
      level,
      message,
      timestamp: new Date().toISOString(),
      ...safeContext,
      ...(error ? { error: error.message, stack: error.stack } : {})
    });
  }

  public static info(message: string, context?: LogContext) {
    console.log(this.formatLog("info", message, context));
  }

  public static warn(message: string, context?: LogContext) {
    console.warn(this.formatLog("warn", message, context));
  }

  public static error(message: string, error?: any, context?: LogContext) {
    console.error(this.formatLog("error", message, context, error));
  }

  public static critical(message: string, details?: any) {
    console.error(this.formatLog("critical", message, { details }));
    // In production, this would trigger an immediate SMS/PagerDuty alert
  }

  public static monitor(metric: string, value: any, context?: LogContext) {
    console.log(this.formatLog("monitor", metric, { ...context, value }));
  }
}

