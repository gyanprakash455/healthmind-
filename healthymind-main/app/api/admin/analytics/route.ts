import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { AnalyticsEngine, AnalyticsRole } from "@/lib/analytics/engine";
import { TenantGuard } from "@/lib/security/tenant-guard";
import { withContext, handleApiError } from "@/lib/api-guard";

export async function GET() {
  return withContext(async () => {
    try {
      const user = await getCurrentUser();
      
      const roleMap: Record<string, AnalyticsRole> = {
        'admin': 'tenant_admin',
        'counselor': 'counselor',
        'student': 'student'
      };
      
      const role = roleMap[user.role] || 'student';
      
      const context = await TenantGuard.fromSession();
      
      const metrics = await AnalyticsEngine.getMetrics({
        userId: user.id,
        tenantId: context.tenantId,
        role,
        plan: 'enterprise' 
      });

      return NextResponse.json({
        ok: true,
        metrics
      });
    } catch (error: any) {
      return handleApiError(error);
    }
  });
}
