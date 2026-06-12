import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError } from "@/lib/api-guard";

type TriagePriorityCase = {
  id: string;
  student_id: string;
  severity: string;
  phq9_score: number | null;
  gad7_score: number | null;
  flags: unknown[] | null;
  status: string;
  created_at: string;
  profiles: unknown;
};

type PrioritizedTriageCase = TriagePriorityCase & {
  priority_score: number;
};

// GET /api/triage/priority — returns sorted priority queue
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, queue: [] });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    // Fetch active cases with latest mood + triage info
    const { data, error } = await supabase
      .from("triage_cases")
      .select(`
        id,
        student_id,
        severity,
        phq9_score,
        gad7_score,
        flags,
        status,
        created_at,
        profiles:student_id(full_name, email)
      `)
      .eq("counselor_id", user.id)
      .eq("status", "active")
      .order("severity", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) throw error;

    // Compute composite priority score
    const cases: TriagePriorityCase[] = data ?? [];
    const queue = cases.map((triageCase): PrioritizedTriageCase => ({
      ...triageCase,
      priority_score:
        (triageCase.phq9_score ?? 0) * 0.4 +
        (triageCase.gad7_score ?? 0) * 0.3 +
        ((triageCase.flags?.length ?? 0) * 5) +
        (triageCase.severity === "critical" ? 30 : triageCase.severity === "high" ? 20 : triageCase.severity === "medium" ? 10 : 0),
    })).sort((a, b) => b.priority_score - a.priority_score);

    return NextResponse.json({ ok: true, queue });
  } catch (error) {
    return handleApiError(error);
  }
}
