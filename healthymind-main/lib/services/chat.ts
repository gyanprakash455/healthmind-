import { chatbotSystemPrompt, getGeminiModel } from "@/lib/ai/config";
import { ModelRegistry } from "@/lib/ai/model-version";
import { detectCrisisRisk, getCrisisGuidance } from "@/lib/ai/safety";
import { isHindi } from "@/lib/ai/crisis-keywords";
import { EventBus } from "@/lib/core/events/event-bus";
import { CircuitBreaker } from "@/lib/core/resilience/circuit-breaker";
import { AppError } from "@/lib/core/errors";
import { Logger } from "@/lib/logger";

/**
 * ChatService — powered by Google Gemini.
 */
export class ChatService {
  public static async processMessage(
    userId: string,
    messages: { role: "user" | "assistant"; content: string }[],
    language: "en" | "hi" = "en",
    correlationId?: string
  ) {
    const lastMessage = messages[messages.length - 1]?.content || "";

    Logger.info(`[ChatService] Processing message for user ${userId}`, { correlationId });

    await EventBus.publish("USER_ACTION", {
      action: "chat_message",
      messageLength: lastMessage.length,
      userId,
      correlationId
    });

    const detectedLang = isHindi(lastMessage) ? "hi" : language;

    // 1. Safety & Crisis Detection
    const crisis = detectCrisisRisk(lastMessage);
    if (crisis) {
      Logger.critical(`[ChatService] Crisis detected for user ${userId}`, { message: lastMessage });
      await EventBus.publish("CRISIS_DETECTED", {
        type: "crisis_detected",
        message: lastMessage,
        userId,
        correlationId
      });
      const guidance = getCrisisGuidance();
      return {
        crisis: true,
        rateLimited: false,
        message: detectedLang === "hi"
          ? `${guidance.title}। आपको अभी मदद की ज़रूरत है। कृपया तुरंत किसी संकट हेल्पलाइन या आपातकालीन सेवाओं से संपर्क करें।`
          : `${guidance.title}. ${guidance.message}`,
      };
    }

    // 2. Rate Limiting
    const userMessageCount = messages.filter(m => m.role === "user").length;
    if (userMessageCount > 10) {
      return {
        crisis: false,
        rateLimited: true,
        message: detectedLang === "hi"
          ? "आपने आज की AI सीमा पार कर ली है।"
          : "You've reached your AI limit for today.",
      };
    }

    // 3. Gemini AI Generation
    const gemini = getGeminiModel(
      undefined,
      chatbotSystemPrompt + (detectedLang === "hi"
        ? "\n\nIMPORTANT: The user is writing in Hindi. Please respond entirely in Hindi (Devanagari script)."
        : "")
    );
    if (!gemini) {
      Logger.warn("[ChatService] Gemini not configured — check GEMINI_API_KEY");
      return {
        crisis: false,
        message: detectedLang === "hi"
          ? "मैं यहाँ आपके साथ हूं। छोटा कदम उठाएं।"
          : "I'm here with you. Take a small step today.",
      };
    }

    // Build chat history in Gemini format
    // Gemini requires the first message in 'history' to be from the 'user'
    let history = messages.slice(0, -1).map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    // Find the first user message and skip everything before it
    const firstUserIndex = history.findIndex(m => m.role === "user");
    if (firstUserIndex !== -1) {
      history = history.slice(firstUserIndex);
    } else {
      history = [];
    }

    try {
      const response = await CircuitBreaker.execute(
        "gemini_chat_v2",
        async () => {
          const chat = gemini.startChat({
            history,
          });
          const result = await chat.sendMessage(lastMessage);
          return result.response.text();
        },
        // Graceful fallback
        async (error?: any) => {
          if (error) {
            Logger.error("[ChatService] Gemini call failed", error as Error);
          } else {
            Logger.warn("[ChatService] Gemini circuit open — returning fallback message");
          }
          return detectedLang === "hi"
            ? "मैं यहाँ आपके साथ हूं। AI सेवा अस्थायी रूप से उपलब्ध नहीं है, कृपया थोड़ी देर बाद पुनः प्रयास करें।"
            : "I'm here with you. The AI service is temporarily unavailable — please try again in a moment.";
        },
        15000 // 15s timeout
      );

      await EventBus.publish("ai.processed", {
        responseLength: response?.length ?? 0,
        userId,
        correlationId
      });

      return { crisis: false, message: response };
    } catch (err) {
      Logger.error(`[ChatService] Gemini failure for user ${userId}`, err as Error);
      return {
        crisis: false,
        message: detectedLang === "hi"
          ? "मैं यहाँ आपके साथ हूं। AI सेवा अस्थायी रूप से उपलब्ध नहीं है।"
          : "I'm here with you. I'm having trouble responding right now — please try again in a moment."
      };
    }
  }
}
