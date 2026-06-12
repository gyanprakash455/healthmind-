import { EventEnvelope } from "../types";
import { Logger } from "../../obs/logger";
import { AIAnalyzer } from "@/lib/ai/analyzer";
import { ingestEvent } from "../../ingestion/ingest";
import { EventIdempotency } from "../idempotency";
import { env } from "@/lib/env";

export async function aiTaskHandler(e: EventEnvelope) {
  if (e.topic !== "AI_TASK_QUEUED") return;
  if (await EventIdempotency.checkAndMark(e.id, "aiTaskHandler")) return;

  const { jobId, text, type } = e.payload;
  const userId = e.userId;
  const correlationId = e.correlationId;

  const { createSupabaseAdminClient } = require("@/lib/supabase/admin");
  const supabase = createSupabaseAdminClient();

  try {
    Logger.info(`[AI Handler] Processing job ${jobId}`, { correlationId, userId });
    
    // 1. Mark as processing
    await supabase.from("async_jobs").update({ status: "processing", updated_at: new Date().toISOString() }).eq("id", jobId);

    // 2. Perform heavy AI task
    let result = null;
    if (type === "emotion_analyze") {
      result = await AIAnalyzer.analyze(text);
      
      await ingestEvent({
        type: "EMOTION",
        userId,
        tenantId: e.tenantId,
        payload: { ...result, textSnippet: text.substring(0, 100) },
        correlationId
      });
    }

    // 3. Mark completed
    await supabase.from("async_jobs").update({ 
      status: "completed", 
      result, 
      updated_at: new Date().toISOString() 
    }).eq("id", jobId);

    await EventIdempotency.resolve(e.id, "aiTaskHandler");
    Logger.info(`[AI Handler] Completed job ${jobId}`, { correlationId, userId });
  } catch (error: any) {
    Logger.error(`[AI Handler] Failed job ${jobId}`, error, { correlationId, userId });
    await supabase.from("async_jobs").update({ 
      status: "failed", 
      error: error.message || "Unknown error", 
      updated_at: new Date().toISOString() 
    }).eq("id", jobId);
    await EventIdempotency.rollback(e.id, "aiTaskHandler");
    throw error;
  }
}
