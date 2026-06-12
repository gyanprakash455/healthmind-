import { detectCrisis } from "./crisis-keywords";
import { getGeminiModel } from "./config";
import { Logger } from "../core/obs/logger";
import { AIFallback } from "./fallback";

export interface AIAnalysisResult {
  sentiment: number; // 0 to 100
  stress: number;    // 0 to 100
  crisis: boolean;
  topics: string[];
}

/**
 * AIAnalyzer — powered by Google Gemini.
 * Analyzes student journal/chat text for sentiment, stress, and crisis signals.
 */
export class AIAnalyzer {
  public static async analyze(text: string): Promise<AIAnalysisResult> {
    // 1. Deterministic crisis keyword check — always runs, bypasses LLM
    const hasCrisisKeyword = detectCrisis(text);
    if (hasCrisisKeyword) {
      Logger.warn("[AIAnalyzer] Crisis keyword detected. Bypassing LLM for immediate escalation.");
      return {
        sentiment: 10,
        stress: 90,
        crisis: true,
        topics: ["Crisis Escalation"],
      };
    }

    const gemini = getGeminiModel();
    if (!gemini) {
      Logger.warn("[AIAnalyzer] Gemini not configured — check GEMINI_API_KEY");
      return AIFallback.emotionAnalysis();
    }

    const prompt = `Analyze the following student text and return ONLY a valid JSON object matching this exact schema (no markdown, no explanation):
{
  "sentiment": <number 0-100, 0=extremely negative, 100=extremely positive>,
  "stress": <number 0-100, 0=calm, 100=severe stress/panic>,
  "crisis": <boolean, true if expressing self-harm, suicide, or imminent danger>,
  "topics": <array of 1-3 strings like "Academic", "Social", "Family", "Health", "Financial">
}

Student text:
"""
${text}
"""`;

    const startTime = Date.now();
    try {
      const result = await gemini.generateContent(prompt);
      const raw = result.response.text().trim();

      // Strip any accidental markdown code fences
      const cleaned = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
      const parsed = JSON.parse(cleaned);

      const latencyMs = Date.now() - startTime;
      Logger.info(`[AIAnalyzer] Analysis complete in ${latencyMs}ms`);

      return {
        sentiment: typeof parsed.sentiment === "number" ? Math.max(0, Math.min(100, parsed.sentiment)) : 50,
        stress: typeof parsed.stress === "number" ? Math.max(0, Math.min(100, parsed.stress)) : 50,
        crisis: hasCrisisKeyword || !!parsed.crisis,
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
      };
    } catch (error) {
      Logger.error("[AIAnalyzer] Gemini inference failed", error as Error);
      return AIFallback.emotionAnalysis();
    }
  }
}
