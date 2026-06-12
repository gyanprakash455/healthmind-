import { Logger } from "@/lib/logger";

/**
 * Exponential Backoff Retry for AI API calls.
 * Retries up to maxRetries times with exponential delay.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelayMs?: number;
    operationName?: string;
  } = {}
): Promise<T> {
  const { maxRetries = 3, baseDelayMs = 1000, operationName = "operation" } = options;

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const delay = baseDelayMs * Math.pow(2, attempt - 1) + Math.random() * 500;

      Logger.warn(`[Retry] ${operationName} failed (attempt ${attempt}/${maxRetries}), retrying in ${Math.round(delay)}ms`, {
        attempt: String(attempt),
        maxRetries: String(maxRetries),
      });

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  Logger.error(`[Retry] ${operationName} exhausted all ${maxRetries} retries`, lastError);
  throw lastError;
}
