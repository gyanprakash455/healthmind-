/**
 * MindCampus Core Event System Types
 */

export type EventTopic = 
  | "user.onboarding_completed"
  | "alert.created"
  | "risk.evaluated"
  | "intervention.assigned"
  | "notification.sent"
  | "tenant.provisioned"
  | "ai.processed"
  | "audit.log_created"
  | "AI_TASK_QUEUED"
  | "EMOTION_SIGNAL_INGESTED"
  | "CRISIS_DETECTED"
  | "USER_ACTION"
  | "PAYMENT_SUCCESS"
  | "SUBSCRIPTION_ACTIVATED"
  | "mood.submitted"
  | "journal.created"
  | "chat.message"
  | "AI_RESPONSE"
  | "EMOTION_ALERT"
  | "emotion.analyzed";

export interface EventEnvelope<T = any> {
  id: string;          // Globally unique event ID
  topic: EventTopic;   // Event topic/type
  userId: string;      // Initiating user
  tenantId: string;    // Mandatory tenant isolation
  ts: number;          // Timestamp (ms)
  correlationId: string; // Distributed tracing ID
  payload: T;          // Event-specific data
  version: string;     // Schema version for evolution
  attempt: number;     // Retry count
}

export type EventHandler<T = any> = (envelope: EventEnvelope<T>) => Promise<void>;

export interface Broker {
  publish(e: EventEnvelope): Promise<void>;
  subscribe(topic: EventTopic, handler: EventHandler): Promise<void>;
}
