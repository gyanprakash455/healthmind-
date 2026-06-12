import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError } from "@/lib/api-guard";
import { buildReportData } from "@/lib/emotion/campus";

export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not available" }, { status: 500 });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") ?? "30d";
    const days = range === "90d" ? 90 : range === "7d" ? 7 : 30;
    const since = new Date(Date.now() - days * 86400000).toISOString();

    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
    const { data: logs } = await supabase
      .from("emotion_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("created_at", since)
      .order("created_at", { ascending: true });

    if (!logs?.length) return NextResponse.json({ ok: false, error: "No data found for report" }, { status: 404 });

    const reportData = buildReportData(logs, profile?.full_name ?? "Student", `${range} Wellness Report`);

    return NextResponse.json({ ok: true, report: reportData });
  } catch (error) {
    return handleApiError(error);
  }
}
