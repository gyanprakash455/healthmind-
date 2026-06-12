import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/session";
import { handleApiError } from "@/lib/api-guard";

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const jobId = params.id;
    if (!jobId) return NextResponse.json({ ok: false, error: "Missing job ID" }, { status: 400 });

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });

    const { data: job, error } = await supabase
      .from("async_jobs")
      .select("id, status, result, error")
      .eq("id", jobId)
      .single();

    if (error || !job) {
      return NextResponse.json({ ok: false, error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      job: {
        id: job.id,
        status: job.status,
        result: job.result,
        error: job.error
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
