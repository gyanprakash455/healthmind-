import { Logger, LogContext } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * External Log Streaming
 * Sends structured logs to ELK/Datadog/CloudWatch via HTTP.
 */

export interface LogStreamConfig {
  enabled: boolean;
  endpoint: string;
  apiKey: string;
  batchSize: number;
  flushIntervalMs: number;
}

const DEFAULT_CONFIG: LogStreamConfig = {
  enabled: !!env.LOG_STREAM_ENDPOINT,
  endpoint: env.LOG_STREAM_ENDPOINT || "",
  apiKey: env.LOG_STREAM_API_KEY || "",
  batchSize: 50,
  flushIntervalMs: 10_000,
};

export class LogStreamer {
  private static buffer: Record<string, any>[] = [];
  private static config = DEFAULT_CONFIG;
  private static flushTimer: ReturnType<typeof setInterval> | null = null;

  /**
   * Initialize the log streamer. Call once at boot.
   */
  static init(config?: Partial<LogStreamConfig>): void {
    if (config) {
      this.config = { ...DEFAULT_CONFIG, ...config };
    }

    if (!this.config.enabled) {
      Logger.info("[LogStreamer] External streaming disabled (no LOG_STREAM_ENDPOINT)");
      return;
    }

    // Set up periodic flush
    this.flushTimer = setInterval(() => this.flush(), this.config.flushIntervalMs);
    Logger.info(`[LogStreamer] Initialized — endpoint: ${this.config.endpoint}, batch: ${this.config.batchSize}`);
  }

  /**
   * Enqueue a log entry for streaming.
   */
  static send(level: string, message: string, context?: LogContext): void {
    if (!this.config.enabled) return;

    this.buffer.push({
      level,
      message,
      timestamp: new Date().toISOString(),
      service: "mindcampus",
      environment: env.NODE_ENV || "development",
      ...context,
    });

    if (this.buffer.length >= this.config.batchSize) {
      this.flush();
    }
  }

  /**
   * Flush buffered logs to the external service.
   */
  private static async flush(): Promise<void> {
    if (this.buffer.length === 0) return;

    const batch = [...this.buffer];
    this.buffer = [];

    try {
      await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "DD-API-KEY": this.config.apiKey,
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify(batch),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Re-buffer on failure (with cap to prevent memory leak)
      if (this.buffer.length < 500) {
        this.buffer.push(...batch);
      }
    }
  }

  /**
   * Shutdown: flush remaining and clear timer.
   */
  static async shutdown(): Promise<void> {
    if (this.flushTimer) clearInterval(this.flushTimer);
    await this.flush();
  }
}
