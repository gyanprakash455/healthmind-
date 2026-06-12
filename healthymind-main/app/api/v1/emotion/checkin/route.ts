import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard, apiResponse, apiError } from "@/lib/api-guard";
import { EmotionService } from "@/lib/services/emotion.service";

const checkinSchema = z.object({
  mood: z.number().int().min(0).max(100),
  stress: z.number().int().min(0).max(100),
  motivation: z.number().int().min(0).max(100),
  energy: z.number().int().min(0).max(100),
  sleep: z.number().int().min(0).max(100).optional(),
});

/**
 * @api {post} /api/v1/emotion/checkin Post Emotion Checkin
 * @apiVersion 1.0.0
 */
export async function POST(request: Request) {
  try {
    const guarded = await withApiGuard({
      request,
      schema: checkinSchema,
      rateLimit: { keyPrefix: "v1_emotion_checkin" },
    });
    if (!guarded.ok) return guarded.response;

    const signals = guarded.data!;
    const supabase = await createSupabaseServerClient();

    if (!supabase) return apiError("Database connection unavailable", 503);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return apiError("Unauthorized", 401);

    const result = await EmotionService.processCheckin(user.id, signals);

    return apiResponse({
      snapshot: result.checkin.snapshot,
      escalation: result.escalation
    });
  } catch (error) {
    return handleApiError(error);
  }
}
