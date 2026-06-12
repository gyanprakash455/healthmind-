import { Logger } from "../obs/logger";

export class CircuitBreaker {
  private static failures = new Map<string, number>();
  private static status = new Map<string, "OPEN" | "CLOSED" | "HALF_OPEN">();
  private static THRESHOLD = 5;
  private static RESET_TIMEOUT = 30000;

  public static async execute<T>(name: string, fn: () => Promise<T>): Promise<T> {
    if (this.status.get(name) === "OPEN") {
      throw new Error(`Circuit Breaker [${name}] is OPEN`);
    }

    try {
      const result = await fn();
      this.onSuccess(name);
      return result;
    } catch (error) {
      this.onFailure(name);
      throw error;
    }
  }

  private static onSuccess(name: string) {
    this.failures.set(name, 0);
    this.status.set(name, "CLOSED");
  }

  private static onFailure(name: string) {
    const f = (this.failures.get(name) || 0) + 1;
    this.failures.set(name, f);
    
    if (f >= this.THRESHOLD) {
      this.status.set(name, "OPEN");
      Logger.warn(`[Resilience] Circuit Breaker [${name}] TRIPPED`);
      
      setTimeout(() => {
        this.status.set(name, "HALF_OPEN");
        Logger.info(`[Resilience] Circuit Breaker [${name}] RESET to HALF_OPEN`);
      }, this.RESET_TIMEOUT);
    }
  }
}
