import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError } from "@/lib/api-guard";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: false, error: "Supabase client failed" }, { status: 500 });

    // Mock data for Admin Intelligence
    const data = {
      department_risk: [
        { name: "Computer Science", risk: 82, students: 1200 },
        { name: "Business School", risk: 45, students: 950 },
        { name: "Mechanical Eng", risk: 68, students: 800 },
        { name: "Medicine", risk: 89, students: 400 },
        { name: "Liberal Arts", risk: 32, students: 1500 },
      ],
      adoption: {
        total_students: 12482,
        active_users: 8920,
        retention_rate: 94.2,
        weekly_growth: 3.5
      },
      roi: {
        sessions_saved: 420,
        prevention_value: 125000,
        staff_efficiency: 28
      }
    };

    return NextResponse.json({ ok: true, intelligence: data });
  } catch (error) {
    return handleApiError(error);
  }
}
