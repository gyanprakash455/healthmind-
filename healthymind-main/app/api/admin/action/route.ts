import { NextResponse } from "next/server";
import { z } from "zod";
import { withApiGuard, handleApiError } from "@/lib/api-guard";
import { getCurrentUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TenantGuard } from "@/lib/security/tenant-guard";


const adminActionSchema = z.object({
  action: z.enum(["trigger-intervention", "broadcast-alert", "generate-report", "apply-ai-insight", "upgrade-plan"]),
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (user.role !== "admin") {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 403 });
    }

    const guard = await withApiGuard({
      request,
      schema: adminActionSchema,
      rateLimit: { keyPrefix: "admin-action" },
    });

    if (!guard.ok) return guard.response;
    const { action, metadata } = guard.data;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new Error("Supabase client not available");
    }

    // 1. Audit Log the action
    await supabase.rpc('log_activity', {
      p_user_id: user.id,
      p_tenant_id: (await TenantGuard.fromSession()).tenantId,

      p_action: action,
      p_description: `Admin ${user.name} triggered ${action}`,
      p_metadata: metadata
    });

    // 2. Perform specific logic
    if (action === "generate-report") {
      // Simulate background processing trigger
      // await triggerReportJob(metadata);
    }

    return NextResponse.json({ 
      ok: true, 
      message: `${action} initiated`,
      idempotencyKey: crypto.randomUUID()
    });
  } catch (error) {
    return handleApiError(error);
  }
}
