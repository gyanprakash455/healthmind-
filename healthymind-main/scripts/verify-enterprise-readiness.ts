import { env } from "../lib/env";
import { TenantGuard } from "../lib/security/tenant-guard";
import { AIAnalyzer } from "../lib/ai/analyzer";
import { AIFallback, AIFailureTier } from "../lib/ai/fallback";
import { CrisisEscalationService } from "../lib/ai/safety";
import { JobQueue, jobQueue } from "../lib/queue/jobQueue";
import { SLO_THRESHOLDS, checkSLOViolations } from "../lib/observability";

async function verify() {
  console.log("--- Enterprise Readiness Verification ---");

  // 1. Env Validation
  console.log("\n1. Environment Validation:");
  console.log(`- NODE_ENV: ${env.NODE_ENV}`);
  console.log(`- App URL: ${env.NEXT_PUBLIC_APP_URL}`);

  // 2. Tenant Isolation
  console.log("\n2. Tenant Isolation:");
  try {
    TenantGuard.assertTenantAccess("tenant-a", "tenant-b");
    console.log("❌ TenantGuard failed to block cross-tenant access");
  } catch (e: any) {
    console.log(`✅ TenantGuard blocked access: ${e.message}`);
  }

  // 3. AI Resilience & Fallback
  console.log("\n3. AI Resilience & Fallback:");
  const fallback = AIFallback.getFallback(AIFailureTier.TOTAL_OUTAGE);
  if (fallback.level === "STABLE" && fallback.sentiment === 50) {
    console.log("✅ AI Fallback (Total Outage) returned safe defaults");
  } else {
    console.log("❌ AI Fallback logic failed");
  }

  // 4. Crisis Escalation
  console.log("\n4. Crisis Escalation:");
  const crisisResult = await AIAnalyzer.analyze("I want to hurt myself");
  if (crisisResult.crisis) {
    await CrisisEscalationService.escalate("user-123", "system-tenant", "critical", "I want to hurt myself");
    console.log("✅ CrisisEscalationService triggered event for high-risk input");
  }

  // 5. DLQ Observability
  console.log("\n5. Job Queue DLQ Visibility:");
  const dlq = jobQueue.getDLQMetadata();
  console.log(`✅ DLQ Metadata: ${dlq.size} total items, last failure: ${dlq.lastFailure || 'none'}`);

  // 6. SLO & Observability
  console.log("\n6. SLO Enforcement:");
  const violation = checkSLOViolations("API_LATENCY_P95_MS", 600);
  if (violation.violated) {
    console.log(`✅ SLO Violation correctly detected: ${violation.current}ms > ${violation.threshold}ms`);
  } else {
    console.log("❌ SLO Violation logic failed");
  }

  console.log("\n--- Verification Logic Complete ---");
}

verify().catch(console.error);
