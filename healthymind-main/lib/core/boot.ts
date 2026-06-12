import { EventBus } from "./events/event-bus";
import { handleRiskEvaluation } from "./events/handlers/risk.handler";
import { handleAlertCreation } from "./events/handlers/alert.handler";
import { handleNotificationDispatch } from "./events/handlers/notification.handler";
import { handleAnalyticsSync } from "./events/handlers/analytics.handler";
import { aiTaskHandler } from "./events/handlers/ai.handler";
import { Logger } from "./obs/logger";

import { ErrorTracker } from "./obs/error-tracker";

import { GrowthAnalytics } from "../analytics/growth";

let booted = false;

/**
 * System Bootstrapper
 * Registers all event handlers and initializes global services.
 * Ensures handlers are only registered once to prevent memory leaks and duplicate execution.
 */
export function bootstrapSystem() {
  if (booted) return;
  booted = true;

  Logger.info("[System] Bootstrapping production layers...");

  // Global Growth Tracking: ensure every session contributes to business metrics
  EventBus.subscribe("USER_ACTION", async (e) => {
    await GrowthAnalytics.logActivity(e.userId, e.tenantId);
  });

  // Global Failure Visibility: ensure no failure is silent or unobserved
  if (typeof process !== "undefined") {
    process.on("unhandledRejection", (reason) => {
      ErrorTracker.capture(reason, { code: "UNHANDLED_REJECTION" });
    });

    process.on("uncaughtException", (error) => {
      ErrorTracker.capture(error, { code: "UNCAUGHT_EXCEPTION" });
      // In production, we allow the process to crash and let the orchestrator (K8s/PM2) restart it.
      process.exit(1);
    });
  }

  // 0. AI Job Queues
  EventBus.subscribe("AI_TASK_QUEUED", aiTaskHandler);

  // 1. Risk Evaluation Pipeline
  EventBus.subscribe("mood.submitted", handleRiskEvaluation);
  EventBus.subscribe("journal.created", handleRiskEvaluation);
  EventBus.subscribe("chat.message", handleRiskEvaluation);
  
  // 2. Alert & Crisis Pipeline
  EventBus.subscribe("risk.evaluated", handleAlertCreation);
  EventBus.subscribe("emotion.analyzed", handleAlertCreation);

  // 3. Downstream Handlers (Async)
  EventBus.subscribe("alert.created", handleNotificationDispatch);
  
  // 4. Analytics & Observability
  EventBus.subscribe("mood.submitted", handleAnalyticsSync);
  EventBus.subscribe("journal.created", handleAnalyticsSync);
  EventBus.subscribe("chat.message", handleAnalyticsSync);
  EventBus.subscribe("risk.evaluated", handleAnalyticsSync);
  EventBus.subscribe("alert.created", handleAnalyticsSync);

  Logger.info("[System] Event handlers registered");
}

// Auto-boot if imported in a server context (e.g. root layout or a specific singleton)
if (typeof window === "undefined") {
  bootstrapSystem();
}
