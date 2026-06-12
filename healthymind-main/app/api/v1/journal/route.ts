import { ApiHelper } from "@/lib/api-helper";
import { ingestEvent } from "@/lib/core/ingestion/ingest";
import { getCurrentUser } from "@/lib/auth/session";

import { TenantGuard } from "@/lib/security/tenant-guard";

export async function POST(request: Request) {
  return ApiHelper.handle(async () => {
    const user = await getCurrentUser();
    if (!user) return ApiHelper.error("Unauthorized", "UNAUTHORIZED", 401, null, request.headers.get("x-correlation-id") || undefined);

    const { tenantId } = await TenantGuard.fromSession();

    const body = await request.json();
    const correlationId = request.headers.get("x-correlation-id") || undefined;

    const result = await ingestEvent({
      type: "JOURNAL",
      userId: user.id,
      tenantId: tenantId ?? "",
      payload: body,
      correlationId
    });

    return ApiHelper.success(result, 200, correlationId);
  });
}
