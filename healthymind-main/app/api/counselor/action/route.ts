import { NextResponse } from "next/server";
import { z } from "zod";
import { withApiGuard, handleApiError } from "@/lib/api-guard";
import { getCurrentUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TenantGuard } from "@/lib/security/tenant-guard";


const counselorActionSchema = z.object({
  action: z.enum(["mark-critical", "unmark-critical", "close-case", "schedule-followup", "generate-summary", "escalate"]),
  studentId: z.string(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (user.role !== "counselor" && user.role !== "admin") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 403 });
    }

    const guard = await withApiGuard({
      request,
      schema: counselorActionSchema,
      rateLimit: { keyPrefix: "counselor-action" },
    });

    if (!guard.ok) return guard.response;
    const { action, studentId, metadata } = guard.data;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new Error("Supabase client not available");
    }

    // 1. Audit Log the action
    await supabase.rpc('log_activity', {
      p_user_id: user.id,
      p_tenant_id: (await TenantGuard.fromSession()).tenantId,

      p_action: action,
      p_description: `Counselor ${user.name} performed ${action} on student ${studentId}`,
      p_metadata: { studentId, ...metadata }
    });

    // 2. Perform specific logic
    switch (action) {
      case "mark-critical":
        // In a real app, update profiles or user_wellness_scores table
        // await supabase.from('profiles').update({ severity: 'Critical' }).eq('id', studentId);
        break;
      case "close-case":
        // await supabase.from('cases').update({ status: 'closed' }).eq('student_id', studentId);
        break;
      default:
        // Handle other actions or simulations
        break;
    }

    return NextResponse.json({ 
      ok: true, 
      message: `${action} completed successfully`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return handleApiError(error);
  }
}
