export const EVENT_TYPES = {
  EMOTION: {
    CREATED: "emotion.created",
    HIGH_RISK: "emotion.high_risk",
    CRITICAL: "emotion.critical",
  },
  JOURNAL: {
    CREATED: "journal.created",
    ANALYZED: "journal.analyzed",
  },
  CHAT: {
    MESSAGE_SENT: "chat.message_sent",
    ANALYZED: "chat.analyzed",
  },
  RISK: {
    EVALUATED: "risk.evaluated",
  },
  ALERT: {
    CREATED: "alert.created",
    RESOLVED: "alert.resolved",
  },
  RECOMMENDATION: {
    GENERATED: "recommendation.generated",
  },
  USER: {
    REGISTERED: "user.registered",
    PROFILE_UPDATED: "user.profile_updated",
    ONBOARDING_COMPLETED: "user.onboarding_completed",
  },
  SUBSCRIPTION: {
    CREATED: "subscription.created",
    UPDATED: "subscription.updated",
    CANCELLED: "subscription.cancelled",
  },
  INTERVENTION: {
    TRIGGERED: "intervention.triggered",
    ASSIGNED: "intervention.assigned",
    COMPLETED: "intervention.completed",
  },
  ANALYTICS: {
    LOGGED: "analytics.logged",
  },
} as const;

export type EventType = typeof EVENT_TYPES;
