/**
 * Centralized Validation Module
 * Re-exports all Zod schemas and provides a generic validation middleware helper.
 */
import { ZodType, ZodError } from "zod";

// Re-export all schemas
export { emotionAnalysisSchema } from "./emotion";
export { chatMessageSchema } from "./chat";
export { adminActionSchema } from "./admin";

/**
 * Generic validation helper for API routes.
 * Returns parsed data or throws a structured validation error.
 */
export function validatePayload<T>(schema: ZodType<T>, data: unknown): { success: true; data: T } | { success: false; errors: any } {
  try {
    const parsed = schema.parse(data);
    return { success: true, data: parsed };
  } catch (error) {
    if (error instanceof ZodError) {
      return { success: false, errors: error.flatten() };
    }
    throw error;
  }
}
