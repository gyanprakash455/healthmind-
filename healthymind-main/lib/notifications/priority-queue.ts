import { Logger } from "@/lib/logger";
import { EmailService, EmailPayload } from "./email";
import { PushService, PushPayload } from "./push";

/**
 * Priority-Based Notification Queue with Delivery Tracking
 */

export type NotificationPriority = "HIGH" | "MEDIUM" | "LOW";
export type DeliveryStatus = "pending" | "sent" | "delivered" | "failed" | "opened";

export interface TrackedNotification {
  id: string;
  channel: "email" | "push";
  priority: NotificationPriority;
  payload: EmailPayload | PushPayload;
  status: DeliveryStatus;
  retryCount: number;
  createdAt: string;
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  error?: string;
}

export class PriorityNotificationQueue {
  private static queue: TrackedNotification[] = [];
  private static history = new Map<string, TrackedNotification>();
  private static processing = false;

  /**
   * Enqueue a notification with priority.
   */
  static async enqueue(
    channel: "email" | "push",
    payload: EmailPayload | PushPayload,
    priority: NotificationPriority = "MEDIUM"
  ): Promise<string> {
    const id = crypto.randomUUID();
    const notification: TrackedNotification = {
      id,
      channel,
      priority,
      payload,
      status: "pending",
      retryCount: 0,
      createdAt: new Date().toISOString(),
    };

    // Insert by priority (HIGH first)
    const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    const insertIdx = this.queue.findIndex((n) => priorityOrder[n.priority] > priorityOrder[priority]);
    if (insertIdx === -1) {
      this.queue.push(notification);
    } else {
      this.queue.splice(insertIdx, 0, notification);
    }

    Logger.info(`[PriorityQueue] Enqueued ${priority} ${channel} notification ${id}`);

    if (!this.processing) {
      this.processQueue();
    }

    return id;
  }

  /**
   * Process the queue in priority order.
   */
  private static async processQueue(): Promise<void> {
    this.processing = true;

    while (this.queue.length > 0) {
      const notification = this.queue.shift()!;

      try {
        let result: { success: boolean; error?: string };
        if (notification.channel === "email") {
          result = await EmailService.send(notification.payload as EmailPayload);
        } else {
          result = await PushService.send(notification.payload as PushPayload);
        }

        if (result.success) {
          notification.status = "sent";
          notification.sentAt = new Date().toISOString();
        } else {
          throw new Error(result.error || "Delivery failed");
        }
      } catch (error: any) {
        notification.retryCount++;
        notification.error = error.message;

        if (notification.retryCount < 3) {
          notification.status = "pending";
          this.queue.push(notification); // Re-enqueue at end
        } else {
          notification.status = "failed";
        }
      }

      this.history.set(notification.id, notification);
    }

    this.processing = false;
  }

  /**
   * Mark a notification as delivered (webhook callback from email provider).
   */
  static markDelivered(id: string): void {
    const n = this.history.get(id);
    if (n) {
      n.status = "delivered";
      n.deliveredAt = new Date().toISOString();
    }
  }

  /**
   * Mark a notification as opened (pixel tracking / webhook).
   */
  static markOpened(id: string): void {
    const n = this.history.get(id);
    if (n) {
      n.status = "opened";
      n.openedAt = new Date().toISOString();
    }
  }

  /**
   * Get delivery stats.
   */
  static getStats(): Record<DeliveryStatus, number> {
    const stats: Record<DeliveryStatus, number> = { pending: 0, sent: 0, delivered: 0, failed: 0, opened: 0 };
    for (const n of this.history.values()) {
      stats[n.status]++;
    }
    stats.pending += this.queue.length;
    return stats;
  }

  /**
   * Get notification status by ID.
   */
  static getStatus(id: string): TrackedNotification | undefined {
    return this.history.get(id) || this.queue.find((n) => n.id === id);
  }
}
