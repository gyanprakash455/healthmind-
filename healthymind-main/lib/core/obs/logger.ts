import { env } from "@/lib/env";

/**
 * Production Logger
 * Provides structured JSON logging with severity levels.
 */
export class Logger {
  public static debug(msg: string, context: Record<string, any> = {}) {
    if (env.NODE_ENV !== "production") {
      this.log("DEBUG", msg, context);
    }
  }

  public static info(msg: string, context: Record<string, any> = {}) {
    this.log("INFO", msg, context);
  }

  public static warn(msg: string, context: Record<string, any> = {}) {
    this.log("WARN", msg, context);
  }

  public static error(msg: string, err?: Error, context: Record<string, any> = {}) {
    this.log("ERROR", msg, {
      ...context,
      error: err ? {
        name: err.name,
        message: err.message,
        stack: err.stack
      } : undefined
    });
  }

  private static log(level: "DEBUG" | "INFO" | "WARN" | "ERROR", msg: string, context: Record<string, any>) {
    const payload = {
      ts: Date.now(),
      level,
      msg,
      ...context
    };
    
    // In production, this would go to stdout/stderr or a log aggregator
    console.log(JSON.stringify(payload));
  }
}
