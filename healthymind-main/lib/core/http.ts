import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * PHASE 7 — Enterprise HTTP Resilience
 * Implements bounded retries, jittered exponential backoff, and strict timeouts.
 * Ensures that third-party service failures (Stripe, OpenAI, Supabase) do not
 * cause cascading failures or request starvation.
 */

interface RetryOptions {
  maxRetries?: number;
  baseDelayMs?: number;
  timeoutMs?: number;
  shouldRetry?: (error: any) => boolean;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: env.DEFAULT_RETRY_COUNT || 3,
  baseDelayMs: 1000,
  timeoutMs: env.DEFAULT_TIMEOUT_MS || 10000,
};

export async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  options: RetryOptions = {}
): Promise<Response> {
  const { maxRetries, baseDelayMs, timeoutMs, shouldRetry } = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries!; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      if (response.ok) return response;

      // Only retry on 5xx or specific status codes
      if (response.status < 500 && response.status !== 429) {
         return response;
      }

      throw new Error(`HTTP_${response.status}`);
    } catch (error: any) {
      lastError = error;
      
      const isTimeout = error.name === "AbortError";
      const isRetryable = shouldRetry ? shouldRetry(error) : true;

      if (attempt === maxRetries || !isRetryable) {
        Logger.error(`[HTTP] Final attempt failed for ${url}`, error);
        throw error;
      }

      // Jittered Exponential Backoff
      const delay = baseDelayMs! * Math.pow(2, attempt) + Math.random() * 100;
      Logger.warn(`[HTTP] Attempt ${attempt + 1} failed for ${url}. Retrying in ${Math.round(delay)}ms...`);
      
      await new Promise((resolve) => setTimeout(resolve, delay));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError;
}
