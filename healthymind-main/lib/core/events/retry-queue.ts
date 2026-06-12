import { EventEnvelope } from "./types";
import { Logger } from "../obs/logger";
import { createSupabaseServerClient } from "../../supabase/server";
import { DLQRepository } from "./dlq.repository";
import { env } from "@/lib/env";

const MAX_ATTEMPTS = env.DEFAULT_RETRY_COUNT;
const BACKOFF_MS = [1000, 5000, 30000, 120000, 600000];

/**
 * Enqueue an event for retry with exponential backoff.
 */
export async function enqueueRetry(e: EventEnvelope, err: any) {
  if (e.attempt >= MAX_ATTEMPTS) {
    await DLQRepository.persist(e, err.message || String(err));
    return;
  }

  const nextAttempt = e.attempt + 1;
  const delay = BACKOFF_MS[e.attempt] || 600000;
  const nextRunAt = Date.now() + delay;

  Logger.warn(`[RetryQueue] Enqueuing retry for ${e.topic}`, { 
    id: e.id,
    correlationId: e.correlationId, 
    attempt: nextAttempt,
    nextRunAt: new Date(nextRunAt).toISOString()
  });

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.from("event_retry_queue").insert({
      envelope_json: e,
      attempt: nextAttempt,
      next_run_at: new Date(nextRunAt).toISOString(),
      last_error: err.message || String(err)
    });
  }
}

/**
 * Worker tick to process due retries.
 */
export async function workerTick(limit = env.QUEUE_WORKER_LIMIT) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return;

  const { data: dueJobs } = await supabase
    .from("event_retry_queue")
    .select("*")
    .lte("next_run_at", new Date().toISOString())
    .limit(limit);

  if (!dueJobs || dueJobs.length === 0) return;

  Logger.info(`[Worker] Processing ${dueJobs.length} due retry jobs`);

  for (const job of dueJobs) {
    try {
      const { EventBus } = await import("./event-bus");
      
      // Update envelope with current attempt from DB
      const envelope: EventEnvelope = {
        ...job.envelope_json,
        attempt: job.attempt
      };

      await EventBus.publish(envelope);
      
      // Success -> Remove from queue
      await supabase.from("event_retry_queue").delete().eq("id", job.id);
      
    } catch (e) {
      if (job.attempt >= MAX_ATTEMPTS) {
        await DLQRepository.persist(job.envelope_json, String(e));
        await supabase.from("event_retry_queue").delete().eq("id", job.id);
      } else {
        // Re-enqueue with updated attempt
        await enqueueRetry({ ...job.envelope_json, attempt: job.attempt }, e);
        // Remove old job entry
        await supabase.from("event_retry_queue").delete().eq("id", job.id);
      }
    }
  }
}
