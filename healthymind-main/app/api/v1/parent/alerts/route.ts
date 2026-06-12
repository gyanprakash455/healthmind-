import { ApiHelper } from "@/lib/api-helper";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ClinicalAlertRow = {
  id: string;
  severity: string;
  status: string | null;
  created_at: string;
};

/**
 * GET /api/v1/parent/alerts
 * High-risk alerts only for parents.
 */
export async function GET() {
  return ApiHelper.handle(async () => {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client not available");
    
    // Fetch critical alerts from the last 7 days
    const { data: alerts, error } = await supabase
      .from("clinical_alerts")
      .select("*")
      .in("severity", ["HIGH", "CRITICAL"])
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Mask sensitive "reason" details for parent view
    const alertRows: ClinicalAlertRow[] = alerts ?? [];
    const maskedAlerts = alertRows.map((alert) => ({
      id: alert.id,
      severity: alert.severity,
      type: "Wellness Notification",
      timestamp: alert.created_at,
      actionTaken: alert.status === "resolved" ? "Under Review" : "Counselor Notified"
    }));

    return ApiHelper.success(maskedAlerts);
  });
}
