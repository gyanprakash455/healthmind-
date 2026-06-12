import { EventEnvelope, EventHandler } from "../types";
import { Logger } from "../../obs/logger";
import { EventIdempotency } from "../idempotency";

/**
 * Notification Handler
 * Dispatches end-user notifications (Push, Email, SMS).
 */
export const handleNotificationDispatch: EventHandler = async (e: EventEnvelope) => {
  if (await EventIdempotency.checkAndMark(e.id, "handleNotificationDispatch")) return;

  try {
    const alert = e.payload;
    
    Logger.info(`[NotificationHandler] Dispatching alerts for ${e.userId}`, { 
      severity: alert.severity,
      reason: alert.reason 
    });

    // Simulation: Send Push Notification
    // In production, integration with Firebase/OneSignal/AWS SNS
    await simulateNotificationDelay();
    
    Logger.info(`[NotificationHandler] Push notification sent to user ${e.userId}`);
    await EventIdempotency.resolve(e.id, "handleNotificationDispatch");
  } catch (err: any) {
    Logger.error(`[NotificationHandler] Failed for event ${e.id}`, err);
    await EventIdempotency.rollback(e.id, "handleNotificationDispatch");
    throw err;
  }
};

async function simulateNotificationDelay() {
  return new Promise(resolve => setTimeout(resolve, 500));
}
