import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { EventBus } from "@/lib/core/events/event-bus";
import { metrics } from "@/lib/core/obs/metrics";
import { handleError } from "@/lib/core/errors";
import { TenantGuard } from '@/lib/security/tenant-guard';

export async function POST(request: Request) {
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  try {
    const { tenantId } = await TenantGuard.fromSession();
    const user = await getCurrentUser();
    const payload = await request.json();
    const { exerciseId, durationSpentSeconds, moodBefore, moodAfter } = payload;

    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error('Supabase not available');

    const { data, error } = await supabase
      .from('user_exercise_sessions')
      .insert({
        user_id: user.id,
        tenant_id: tenantId,
        exercise_id: exerciseId,
        status: 'completed',
        duration_spent_seconds: durationSpentSeconds,
        mood_before: moodBefore,
        mood_after: moodAfter,
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    await EventBus.publish("USER_ACTION", {
      route: "/api/wellness/sessions",
      userId: user.id,
      payload,
      correlationId
    });

    return NextResponse.json({
      ok: true,
      session: data
    });
  } catch (error: any) {
    handleError(error, correlationId);
    metrics.inc("error_count", { route: "/api/wellness/sessions" });
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
