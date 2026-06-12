import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard, withContext } from "@/lib/api-guard";
import { EventBus } from "@/lib/core/events/event-bus";
import { getCurrentUser } from "@/lib/auth/session";

const analyzeSchema = z.object({
  text: z.string().min(1).max(10000),
});

export async function POST(request: Request) {
  return withContext(async () => {
    try {
      const guarded = await withApiGuard({
        request,
        schema: analyzeSchema,
        rateLimit: { keyPrefix: "emotion_analyze" },
      });
      if (!guarded.ok) return guarded.response;

      const { text } = guarded.data!;
      
      const user = await getCurrentUser();
      if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });

      // 1. Create a job record in DB
      const { data: jobData, error: jobError } = await supabase
        .from("async_jobs")
        .insert({
          user_id: user.id,
          job_type: "emotion_analyze",
          status: "pending"
        })
        .select("id")
        .single();

      if (jobError || !jobData) {
        throw new Error("Failed to create async job");
      }

      const correlationId = request.headers.get("x-correlation-id") || crypto.randomUUID();

      // 2. Queue the job for background processing (Distributed & Replayable)
      await EventBus.publish("AI_TASK_QUEUED", {
        jobId: jobData.id,
        type: "emotion_analyze",
        text,
        correlationId
      });

      // 3. Return 202 Accepted immediately
      return NextResponse.json({ ok: true, jobId: jobData.id }, { status: 202 });
    } catch (error) {
      return handleApiError(error);
    }
  });
}
