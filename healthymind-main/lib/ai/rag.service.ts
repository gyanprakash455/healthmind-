import { openai } from "./config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Logger } from "../core/obs/logger";
import { withRetry } from "./retry";
import { AIMonitor } from "./monitor";

export interface RAGDocument {
  userId: string;
  sourceType: "journal" | "mood_note" | "chat_message" | "assessment";
  sourceId: string;
  content: string;
}

export class RAGService {
  /**
   * Generates an embedding for a document and stores it in the vector database.
   */
  public static async ingestDocument(doc: RAGDocument): Promise<boolean> {
    if (!openai) {
      Logger.warn("[RAGService] OpenAI client not configured. Skipping ingest.");
      return false;
    }

    const startTime = Date.now();
    try {
      // Create embedding using text-embedding-3-small
      const response = await withRetry(
        () =>
          openai!.embeddings.create({
            model: "text-embedding-3-small",
            input: doc.content,
          }),
        { operationName: "Create Embedding" }
      ) as any;

      const embedding = response.data[0].embedding;
      const latencyMs = Date.now() - startTime;

      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase client not initialized");

      const { error } = await supabase.from("document_embeddings").insert({
        user_id: doc.userId,
        source_type: doc.sourceType,
        source_id: doc.sourceId,
        content: doc.content,
        embedding: embedding,
      });

      if (error) throw error;

      AIMonitor.recordSuccess(latencyMs, response.usage?.total_tokens || 0);
      Logger.info(`[RAGService] Successfully ingested document ${doc.sourceId}`);
      return true;
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      AIMonitor.recordFailure(latencyMs);
      Logger.error(`[RAGService] Failed to ingest document ${doc.sourceId}`, error as Error);
      return false;
    }
  }

  /**
   * Queries the vector database for relevant historical context.
   */
  public static async retrieveContext(userId: string, query: string, maxTokens: number = 2000): Promise<string> {
    if (!openai) return "";

    const startTime = Date.now();
    try {
      const response = await withRetry(
        () =>
          openai!.embeddings.create({
            model: "text-embedding-3-small",
            input: query,
          }),
        { operationName: "Retrieve Context Embedding" }
      ) as any;

      const queryEmbedding = response.data[0].embedding;
      const latencyMs = Date.now() - startTime;

      const supabase = await createSupabaseServerClient();
      if (!supabase) return "";

      const { data: matches, error } = await supabase.rpc("match_documents", {
        query_embedding: queryEmbedding,
        match_threshold: 0.7, // Adjust threshold based on testing
        match_count: 5,
        p_user_id: userId,
      });

      if (error) throw error;
      if (!matches || matches.length === 0) return "";

      AIMonitor.recordSuccess(latencyMs, response.usage?.total_tokens || 0);

      // Construct a unified context string
      let context = "Relevant historical context for this student:\n";
      for (const match of matches) {
        context += `- [${match.source_type}]: ${match.content}\n`;
      }

      return context;
    } catch (error) {
      const latencyMs = Date.now() - startTime;
      AIMonitor.recordFailure(latencyMs);
      Logger.error("[RAGService] Context retrieval failed", error as Error);
      return "";
    }
  }
}

