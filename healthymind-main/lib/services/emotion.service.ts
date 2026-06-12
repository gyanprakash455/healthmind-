import { EmotionRepository } from "@/lib/repositories/emotion.repo";
import { UserRepository } from "@/lib/repositories/user.repo";
import { EmotionCheckin, EmotionSignals } from "@/lib/domain/types/emotion";
import { buildSnapshot, computeTrend } from "@/lib/emotion/score";
import { evaluateEscalation } from "@/lib/emotion/nudges";
import { eventBus } from "../events/event-bus";
import { EVENT_TYPES } from "../events/event-types";
import { queue, JOBS } from "@/lib/jobs/queue";
import "@/lib/services/intervention.service"; // Side-effect: registers listeners

export class EmotionService {
  public static async processCheckin(userId: string, signals: EmotionSignals) {
    // 1. Get User Context
    const user = await UserRepository.getById(userId);
    if (!user) throw new Error("User not found");

    // 2. Compute Trend
    const history = await EmotionRepository.getHistory(userId, 14);
    let trend = 0;
    if (history.length) {
      const d7 = new Date(Date.now() - 7 * 86400000).toISOString();
      const recent = history.filter(h => h.created_at >= d7).map(h => h.score);
      const prev = history.filter(h => h.created_at < d7).map(h => h.score);
      trend = computeTrend(recent, prev);
    }

    // 3. Build Snapshot
    const snapshot = buildSnapshot(signals, trend);

    // 4. Create Domain Entity
    const checkin = new EmotionCheckin(userId, user.institutionId, signals, snapshot);

    // 5. Persist
    await EmotionRepository.saveCheckin(checkin);

    // 6. Handle Escalation
    const fullHistory = await EmotionRepository.getHistory(userId, 30); // Use longer history for escalation
    const escalation = evaluateEscalation(fullHistory);

    if (escalation.escalate) {
      await EmotionRepository.createAlert(userId, user.institutionId, {
        severity: escalation.level === "immediate" ? "CRITICAL" : "HIGH",
        reason: escalation.reasons.join(", "),
      });
      
      // Emit Event
      eventBus.emit(EVENT_TYPES.EMOTION.HIGH_RISK, { userId, escalation });
    }

    // 7. Async Background Jobs
    await queue.enqueue(JOBS.PROCESS_AI_INSIGHTS, { userId, checkinId: userId }); // Example
    
    // 8. Emit Generic Event
    eventBus.emit(EVENT_TYPES.EMOTION.CREATED, { userId, checkin });

    return { checkin, escalation };
  }
}
