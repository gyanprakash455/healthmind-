import { EventBus } from "@/lib/core/events/event-bus";
import { AppError } from "@/lib/core/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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
        .update({ onboarded: true, ...data })
        .eq("id", userId);

      if (error) {
        throw new AppError("Failed to update profile", "DB_ERROR", 500, true);
      }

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
