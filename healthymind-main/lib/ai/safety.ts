import { detectCrisis } from "@/lib/ai/crisis-keywords";
import { Logger } from "@/lib/logger";
import { EventBus } from "@/lib/core/events/event-bus";

export class CrisisEscalationService {
  static async escalate(userId: string, tenantId: string, riskLevel: 'high' | 'critical', message: string) {
    Logger.error(`[CrisisEscalation] ESCALATING crisis for user ${userId} (Tenant: ${tenantId})`, { riskLevel });
    
    await EventBus.publish("CRISIS_DETECTED", {
      userId,
      tenantId,
      riskLevel,
      originalMessage: message,
      timestamp: new Date().toISOString()
    });
  }
}

// Keep original pattern-based approach + new unified detector
const riskPatterns = [
  /kill myself/i,
  /suicide/i,
  /self harm/i,
  /hurt myself/i,
  /end my life/i,
  /panic attack/i,
  /abuse/i,
  /unsafe right now/i,
  /want to die/i,
  /no reason to live/i,
  /better off dead/i,
  /end it all/i,
  /not worth living/i,
  /can't go on/i,
  /overdose/i,
  /hang myself/i,
];

export function detectCrisisRisk(message: string): boolean {
  // Check regex patterns AND Hindi/expanded keyword list
  return riskPatterns.some(p => p.test(message)) || detectCrisis(message);
}

export function getCrisisGuidance() {
  return {
    title: "Immediate support matters right now",
    message:
      "This sounds like it may involve urgent risk. Please contact local emergency services or a crisis line right away, and reach out to a trusted person or campus support contact if you can.",
    actions: ["Contact emergency services", "View crisis resources", "Request human support"],
  };
}
