import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard, withContext } from "@/lib/api-guard";
import { EmotionService } from "@/lib/services/emotion";
import { buildSnapshot } from "@/lib/emotion/score";
import { EventBus } from "@/lib/core/events/event-bus";
import { metrics } from "@/lib/core/obs/metrics";
import { handleError } from "@/lib/core/errors";

const checkinSchema = z.object({
  mood: z.number().int().min(0).max(100),
  stress: z.number().int().min(0).max(100),
  motivation: z.number().int().min(0).max(100),
  energy: z.number().int().min(0).max(100),
  sleep: z.number().int().min(0).max(100).optional(),
});

export async function POST(request: Request) {
  return withContext(async () => {
    const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
    try {
      const guarded = await withApiGuard({
        request,
        schema: checkinSchema,
        rateLimit: { keyPrefix: "emotion_checkin" },
      });
      if (!guarded.ok) return guarded.response;

      const signals = guarded.data!;
      const supabase = await createSupabaseServerClient();

      if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

        const { checkin, escalation } = await EmotionService.processCheckin(user.id, signals);

        await EventBus.publish("EMOTION_SIGNAL_INGESTED", {
          route: "/api/emotion/checkin",
          userId: user.id,
          payload: signals,
          correlationId
        });

        return NextResponse.json({ 
          ok: true, 
          snapshot: checkin.snapshot, 
          escalation 
        });
      }

      const snapshot = buildSnapshot(signals, 0);
      return NextResponse.json({ ok: true, snapshot });
    } catch (error) {
      handleError(error, correlationId);
      metrics.inc("error_count", { route: "/api/emotion/checkin" });
      return handleApiError(error);
    }
  });
}
