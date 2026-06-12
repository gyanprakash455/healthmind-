import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError } from "@/lib/api-guard";
import { 
  buildDeptHeatmap, 
  analyzeExamWeekStress, 
  compareResidence, 
  computeCampusWellnessIndex 
} from "@/lib/emotion/campus";

export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not available" }, { status: 500 });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    // Verify admin/tenant_admin role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, institution_id")
      .eq("id", user.id)
      .single();

    if (!profile || (profile.role !== "admin" && profile.role !== "tenant_admin")) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") ?? "30d";
    const days = range === "90d" ? 90 : range === "7d" ? 7 : 30;
    const since = new Date(Date.now() - days * 86400000).toISOString();

    // Fetch all logs for this tenant
    const { data: logs } = await supabase
      .from("emotion_logs")
      .select("*")
      .eq("tenant_id", profile.institution_id)
      .gte("created_at", since);

    if (!logs?.length) return NextResponse.json({ ok: true, stats: null });

    // Fetch profile maps (dept, residence) for aggregation
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, department, residence_type")
      .eq("institution_id", profile.institution_id);

    const deptMap: Record<string, string> = {};
    const residenceMap: Record<string, "hostel" | "day_scholar"> = {};
    profiles?.forEach((p: any) => {
      deptMap[p.id] = p.department ?? "Unknown";
      residenceMap[p.id] = p.residence_type as any ?? "day_scholar";
    });

    // Compute stats
    const wellnessIndex = computeCampusWellnessIndex(logs, profiles?.length ?? 100);
    const deptHeatmap = buildDeptHeatmap(logs, deptMap);
    const residenceComp = compareResidence(logs, residenceMap);
    
    // Exam week: assume last 7 days were exams if query param set, or use mock dates
    const examStats = analyzeExamWeekStress(
      logs, 
      new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10), // Mock exam start
      new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),  // Mock exam end
      deptMap
    );

    return NextResponse.json({
      ok: true,
      wellnessIndex,
      deptHeatmap,
      residenceComp,
      examStats,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
