import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { WellnessEngine } from '@/lib/wellness/engine';
import { EventBus } from "@/lib/core/events/event-bus";
import { metrics } from "@/lib/core/obs/metrics";
import { handleError } from "@/lib/core/errors";
import { TenantGuard } from '@/lib/security/tenant-guard';


export async function GET(request: Request) {
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  try {
    const { tenantId } = await TenantGuard.fromSession();
    const user = await getCurrentUser();

    
    const recommendations = await WellnessEngine.getRecommendations(user.id, tenantId ?? "");

    await EventBus.publish("USER_ACTION", {
      route: "/api/wellness/recommendations",
      userId: user.id,
      correlationId
    });

    return NextResponse.json({
      ok: true,
      data: recommendations
    });
  } catch (error: any) {
    handleError(error, correlationId);
    metrics.inc("error_count", { route: "/api/wellness/recommendations" });
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
