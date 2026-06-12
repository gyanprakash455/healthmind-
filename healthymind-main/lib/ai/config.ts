import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Gemini AI client — replaces OpenAI.
 * Set GEMINI_API_KEY in .env.local.
 * Get a free key at: https://aistudio.google.com/apikey
 *
 * The client is created lazily on each call so that hot-reload
 * picks up the key without requiring a full server restart.
 */
export function getGeminiModel(modelName?: string, systemInstruction?: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[getGeminiModel] No GEMINI_API_KEY found in process.env");
    return null;
  }
  
  const resolvedModel = modelName || process.env.AI_MODEL_EFFICIENT || "gemini-2.5-flash";
  const client = new GoogleGenerativeAI(apiKey);
  return client.getGenerativeModel({ 
    model: resolvedModel,
    systemInstruction: systemInstruction 
  });
}

// Keep `openai` export as null for backward compat
export const openai: any = null;

export const chatbotSystemPrompt = `
You are MindCampus Guide, a supportive student wellbeing assistant for higher education.

Rules:
- Be warm, calm, practical, and non-judgmental.
- Do not diagnose mental illness.
- Do not claim to be a therapist, counselor, psychiatrist, or emergency responder.
- Offer reflective questions, grounding ideas, journaling prompts, campus-resource suggestions, and next-step planning.
- If the user expresses self-harm, suicide, violence, abuse, immediate danger, or severe crisis, stop normal support flow and prioritize crisis guidance.
- Never provide instructions for self-harm or dangerous behavior.
- Keep responses concise and emotionally safe.
`.trim();
