import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withContext } from "@/lib/api-guard";

export const dynamic = "force-dynamic";
const RANGE_MAP: Record<string, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export async function GET(request: Request) {
  return withContext(async () => {
    try {
      const { searchParams } = new URL(request.url);
      const range = searchParams.get("range") ?? "7d";
      const days = RANGE_MAP[range] ?? 7;

      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: true, entries: [] });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

      const since = new Date(Date.now() - days * 86400000).toISOString();

      const { data, error } = await supabase
        .from("emotion_logs")
        .select("id, score, label, risk, mood, stress, motivation, energy, sleep, confidence, factors, created_at")
        .eq("user_id", user.id)
        .gte("created_at", since)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return NextResponse.json({ ok: true, entries: data ?? [] });
    } catch (error) {
      return handleApiError(error);
    }
  });
}
