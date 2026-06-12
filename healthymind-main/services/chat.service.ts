import { EventBus } from "@/lib/core/events/event-bus";
import { openai } from "@/lib/ai/config";
import { ModelRegistry } from "@/lib/ai/model-version";
import { Logger } from "@/lib/logger";
import { CircuitBreaker } from "@/lib/core/resilience/circuit-breaker";

export class ChatService {
  public static async processMessage(
    userId: string,
    messages: { role: "user" | "assistant"; content: string }[],
    correlationId?: string
  ) {
    const lastMessage = messages[messages.length - 1]?.content || "";

    await EventBus.publish("USER_ACTION", { 
      action: "chat_message", 
      messageLength: lastMessage.length, 
      userId,
      correlationId
    });

    try {
      const response = await CircuitBreaker.execute(
        "openai_chat",
        async () => {
          const model = ModelRegistry.getCostEffectiveModel("chat", "efficient");
          const result = await (openai as any).chat.completions.create({
            model: model.modelName,
            messages: messages.map(m => ({ role: m.role, content: m.content })),
          });
          return result.choices[0].message.content;
        },
        async () => {
          return "I'm having trouble connecting right now. Please try again in a moment.";
        }
      );

      await EventBus.publish("AI_RESPONSE", { 
        responseLength: response.length, 
        userId,
        correlationId
      });

      return { message: response };
    } catch (err) {
      Logger.error(`[ChatService] AI failure for user ${userId}`, err);
      throw err;
    }
  }
}
