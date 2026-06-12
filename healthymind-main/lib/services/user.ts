import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/core/errors";
import { EventBus } from "@/lib/core/events/event-bus";
import { Logger } from "@/lib/logger";

/**
 * PHASE 8 — Enterprise User Service
 * Manages user lifecycle, onboarding, and profile synchronization.
 */
export class UserService {
  public static async completeOnboarding(userId: string, data: any, correlationId?: string) {
    if (!userId) {
      throw new AppError("User ID is required", "INVALID_INPUT", 400);
    }

    try {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new AppError("Supabase not available", "DB_ERROR", 500);

      const { error } = await supabase
        .from("profiles")
        .update({ 
          onboarded: true, 
          updated_at: new Date().toISOString(),
          ...data 
        })
        .eq("id", userId);

      if (error) {
        Logger.error(`[UserService] Failed to update profile for ${userId}`, error);
        throw new AppError("Failed to update profile", "DB_ERROR", 500, true);
      }

      Logger.info(`[UserService] Onboarding completed for user ${userId}`);
      await EventBus.publish("USER_ACTION", { 
        action: "onboarding_completed", 
        userId,
        correlationId 
      });

      return { success: true };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("Failed to complete onboarding", "USER_ERROR", 500, false, "error", correlationId);
    }
  }
}
