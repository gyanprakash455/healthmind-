import { Logger } from "@/lib/logger";
import { env } from "@/lib/env";

/**
 * AI Model Versioning
 * Tracks which model + version was used for each request for auditability and A/B testing.
 */

export interface ModelVersion {
  modelName: string;
  version: string;
  provider: string;
}

export interface InferenceRecord {
  requestId: string;
  userId: string;
  tenantId: string;
  model: ModelVersion;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  success: boolean;
  timestamp: string;
}

// Model tiers for cost optimization
export type ModelTier = "premium" | "efficient";

export const MODEL_TIERS: Record<string, Record<ModelTier, ModelVersion>> = {
  emotion_analysis: {
    efficient: { modelName: env.AI_MODEL_EFFICIENT, version: "2.5-flash", provider: "google" },
    premium: { modelName: env.AI_MODEL_PREMIUM, version: "2.5-pro", provider: "google" },
  },
  chat: {
    efficient: { modelName: env.AI_MODEL_EFFICIENT, version: "2.5-flash", provider: "google" },
    premium: { modelName: env.AI_MODEL_PREMIUM, version: "2.5-pro", provider: "google" },
  },
};

export const CURRENT_MODELS: Record<string, ModelVersion> = {
  chat: MODEL_TIERS.chat.premium,
  emotion_analysis: MODEL_TIERS.emotion_analysis.efficient,
};

/**
 * Records an inference for audit, debugging, and A/B analysis.
 */
export class ModelRegistry {
  private static inferenceLog: InferenceRecord[] = [];

  /**
   * Get the standard model for a task.
   */
  static getModel(task: keyof typeof CURRENT_MODELS): ModelVersion {
    return CURRENT_MODELS[task] || CURRENT_MODELS.chat;
  }

  /**
   * Cost-Aware Selection: Returns a model based on requested tier.
   * Use 'efficient' for background/bulk tasks, 'premium' for critical user-facing tasks.
   */
  static getCostEffectiveModel(task: string, tier: ModelTier = "efficient"): ModelVersion {
    const taskTiers = MODEL_TIERS[task];
    if (taskTiers) {
      return taskTiers[tier];
    }
    return CURRENT_MODELS[task] || CURRENT_MODELS.chat;
  }

  static recordInference(record: InferenceRecord): void {
    this.inferenceLog.push(record);
    Logger.info(`[ModelRegistry] Inference recorded: ${record.model.modelName}@${record.model.version}`, {
      requestId: record.requestId,
      userId: record.userId,
      latencyMs: String(record.latencyMs),
    });

    // In production, persist to DB:
    // await db.insert(aiInferenceLog).values(record);
  }

  static getRecentInferences(limit: number = 100): InferenceRecord[] {
    return this.inferenceLog.slice(-limit);
  }
}
