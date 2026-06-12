import { Logger } from "./logger";

/**
 * Lightweight Metrics System
 * In-memory storage for counters and histograms.
 * Exposes data in Prometheus-compatible format.
 */
class Metrics {
  private counters = new Map<string, number>();
  private histograms = new Map<string, number[]>();

  public inc(name: string, labels: Record<string, string | number> = {}) {
    const key = this.serializeKey(name, labels);
    this.counters.set(key, (this.counters.get(key) || 0) + 1);
  }

  public observe(name: string, value: number, labels: Record<string, string | number> = {}) {
    const key = this.serializeKey(name, labels);
    if (!this.histograms.has(key)) {
      this.histograms.set(key, []);
    }
    const values = this.histograms.get(key)!;
    values.push(value);
    
    // Memory Guard: Prevent array from growing indefinitely.
    // Keep last 1000 observations for moving average.
    if (values.length > 1000) {
      values.shift();
    }
  }

  public expose() {
    let output = "";
    
    // Format Counters
    for (const [key, value] of this.counters.entries()) {
      output += `${key} ${value}\n`;
    }

    // Format Histograms (Simplified: Mean and Count)
    for (const [key, values] of this.histograms.entries()) {
      const sum = values.reduce((a, b) => a + b, 0);
      const count = values.length;
      output += `${key}_sum ${sum}\n`;
      output += `${key}_count ${count}\n`;
      output += `${key}_avg ${sum / count}\n`;
    }

    return output;
  }

  private serializeKey(name: string, labels: Record<string, string | number>) {
    if (Object.keys(labels).length === 0) return name;
    const labelStr = Object.entries(labels)
      .map(([k, v]) => `${k}="${v}"`)
      .join(",");
    return `${name}{${labelStr}}`;
  }
}

export const metrics = new Metrics();

/**
 * Observability Helper
 */
export function trackApiRequest(route: string, method: string, status: number, duration: number) {
  metrics.inc("api_requests_total", { route, method, status });
  metrics.observe("api_latency_ms", duration, { route });
  
  if (status >= 400) {
    metrics.inc("error_count", { route, status });
  }

  if (status >= 500) {
    Logger.error(`[Metrics] 5xx detected on ${route}`, new Error(`Status ${status}`));
  }
}

export function trackEvent(topic: string, success: boolean) {
  metrics.inc(success ? "events_published_total" : "events_failed_total", { topic });
}
// @graphify: observability
// @graphify: metrics
