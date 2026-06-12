import { ApiHelper } from "@/lib/api-helper";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * GET /api/v1/parent/summary
 * Aggregated, privacy-safe wellness overview for parents.
 */
export async function GET() {
  return ApiHelper.handle(async () => {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase client not available");
    
    // In production, we'd fetch the parent-student mapping first
    // For now, we'll return an aggregated summary of "Alex Johnson"
    
    const summary = {
      studentName: "Alex Johnson",
      overallWellness: "STABLE",
      attendance: 94,
      lastActivity: "2 hours ago",
      engagementLevel: "HIGH",
      privacyNotice: "Direct clinical details (journals/chat) are withheld to protect student confidentiality."
    };

    return ApiHelper.success(summary);
  });
}
