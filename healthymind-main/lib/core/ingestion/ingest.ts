import { crypto } from "next/dist/compiled/@edge-runtime/primitives"; // Mock or use native crypto
import { MoodSchema, JournalSchema, ChatSchema, IngestionTypeSchema } from "./schemas";
import { EventBus } from "../events/event-bus";
import { EventTopic, EventEnvelope } from "../events/types";
import { Logger } from "../obs/logger";
import { createSupabaseServerClient } from "../../supabase/server";

interface IngestInput {
  type: "MOOD" | "JOURNAL" | "CHAT" | "EMOTION";
  userId: string;
  tenantId: string;
  payload: any;
  correlationId?: string;
}

/**
 * Ingestion Pipeline (Production Grade)
 * Flow: Validate → Normalize → Persist Raw → Process → Update Aggregates → Emit
 */
export async function ingestEvent(input: IngestInput) {
  const correlationId = input.correlationId || Math.random().toString(36).substring(7);
  const loggerCtx = { correlationId, userId: input.userId, tenantId: input.tenantId, type: input.type };

  Logger.info("[Ingestion] Starting pipeline", loggerCtx);

  try {
    // 1. VALIDATE
    const validatedPayload = validate(input.type, input.payload);
    
    // 2. NORMALIZE
    const topic = mapTypeToTopic(input.type);
    const envelope: EventEnvelope = {
      id: crypto.randomUUID(),
      topic,
      userId: input.userId,
      tenantId: input.tenantId,
      ts: Date.now(),
      correlationId,
      payload: validatedPayload,
      version: "1.0",
      attempt: 0
    };

    // 3. PERSIST RAW (Atomic if possible, but fire-and-forget for speed in dev)
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.from("events").insert({
        id: envelope.id,
        topic: envelope.topic,
        user_id: envelope.userId,
        payload: envelope.payload,
        ts: envelope.ts,
        correlation_id: envelope.correlationId,
        attempt: 0
      });
    }

    // 4. PROCESS (In-pipeline logic, e.g. immediate feature extraction)
    const processingResult = await quickProcess(envelope);

    // 5. UPDATE AGGREGATES (User metrics sync)
    if (supabase) {
      await updateMetrics(supabase, envelope.userId, processingResult);
    }

    // 6. EMIT DOMAIN EVENT (Distributed & Replayable)
    await EventBus.publish(envelope);

    Logger.info("[Ingestion] Pipeline completed", loggerCtx);
    return { success: true, eventId: envelope.id };

  } catch (err) {
    Logger.error("[Ingestion] Pipeline failed", err as Error, loggerCtx);
    throw err;
  }
}

function validate(type: string, payload: any) {
  switch (type) {
    case "MOOD": return MoodSchema.parse(payload);
    case "JOURNAL": return JournalSchema.parse(payload);
    case "CHAT": return ChatSchema.parse(payload);
    default: return payload;
  }
}

function mapTypeToTopic(type: string): EventTopic {
  switch (type) {
    case "MOOD": return "mood.submitted";
    case "JOURNAL": return "journal.created";
    case "CHAT": return "chat.message";
    case "EMOTION": return "emotion.analyzed";
    default: throw new Error(`Unknown ingestion type: ${type}`);
  }
}

async function quickProcess(e: EventEnvelope) {
  // Mock feature extraction
  return { lastScore: e.payload.score || 50 };
}

async function updateMetrics(supabase: any, userId: string, data: any) {
  await supabase.from("user_metrics").upsert({
    user_id: userId,
    last_score: data.lastScore,
    last_updated: new Date().toISOString()
  });
}
