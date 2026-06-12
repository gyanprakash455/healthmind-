import { ApiHelper, withContext } from "@/lib/api-guard";
import { moodSchema } from "@/lib/validation";
import { getCurrentUser } from "@/lib/auth/session";
import { ChaosEngine } from "@/lib/chaos/chaos-engine";
import { DistributedCircuitBreaker } from "@/lib/resilience/distributed-cb";
import { OverloadProtector } from "@/lib/resilience/overload-protector";
import { AdaptiveRateLimiter } from "@/lib/security/adaptive-rate-limiter";
import { orchestrator } from "@/lib/services/orchestrator";

export async function POST(request: Request) {
  return withContext(async () => {
    return ApiHelper.handle(async () => {
      const user = await getCurrentUser();
      // ... rest of the logic
      const allowed = await OverloadProtector.shouldAllow(1, "mood_ingestion");
      if (!allowed) return ApiHelper.error("Service Unavailable", "SYSTEM_OVERLOAD", 503);

      const institutionId = user.institutionId || "system";
      const rlResult = await AdaptiveRateLimiter.check(request, institutionId, "starter");
      if (!rlResult.success) return ApiHelper.error("Too many requests", "RATE_LIMIT_EXCEEDED", 429);

      return await ChaosEngine.wrap("database", async () => {
        return await DistributedCircuitBreaker.execute("mood_orchestration", async () => {
          const body = await request.json();
          const validated = moodSchema.parse(body);

          const result = await orchestrator.processSignal(
            user.id,
            user.institutionId || "system",
            "mood",
            undefined,
            { score: validated.mood, tags: validated.tags }
          );

          return ApiHelper.success({
            entry: { ...validated, id: crypto.randomUUID(), created_at: new Date().toISOString() },
            riskLevel: result.risk.level
          });
        }, () => {
          return ApiHelper.error("Service temporarily degraded", "CIRCUIT_OPEN", 503);
        });
      });
    });
  });
}
