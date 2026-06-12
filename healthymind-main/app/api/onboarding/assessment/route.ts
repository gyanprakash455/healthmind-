import { z } from "zod";
import { withApiGuard, handleApiError, apiResponse, withContext } from "@/lib/api-guard";
import { orchestrator } from "@/lib/services/orchestrator";
import { getCurrentUser } from "@/lib/auth/session";
import { EventBus } from "@/lib/core/events/event-bus";
import { metrics } from "@/lib/core/obs/metrics";
import { handleError } from "@/lib/core/errors";
import { env } from "@/lib/env";

const assessmentSchema = z.object({
  phq9: z.number().min(0).max(27),
  scores: z.record(z.string(), z.number()),
});

export async function POST(req: Request) {
  return withContext(async () => {
    const correlationId = req.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
    try {
      const user = await getCurrentUser();
      if (!user) return handleApiError(new Error("Unauthorized"));

      const guard = await withApiGuard({
        request: req,
        schema: assessmentSchema,
      });

      if (!guard.ok) return guard.response;

      const result = await orchestrator.completeOnboarding(user.id, guard.data);

      await EventBus.publish("user.onboarding_completed", {
        route: "/api/onboarding/assessment",
        userId: user.id,
        payload: guard.data,
        correlationId
      });

      const response = apiResponse(result);
      
      response.cookies.set("mindcampus-profile-completed", "true", {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
      });

      return response;
    } catch (error) {
      handleError(error, correlationId);
      metrics.inc("error_count", { route: "/api/onboarding/assessment" });
      return handleApiError(error);
    }
  });
}
