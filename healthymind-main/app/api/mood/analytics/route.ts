import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError } from "@/lib/api-guard";

type MoodAnalyticsEntry = {
  mood: number;
  created_at: string;
};

// GET /api/mood/analytics
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        analytics: { weeklyAvg: 6.5, streak: 0, distribution: {}, trend: [] },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from("mood_entries")
      .select("mood, created_at")
      .eq("user_id", user.id)
      .gte("created_at", sevenDaysAgo)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const entries: MoodAnalyticsEntry[] = data ?? [];
    const weeklyAvg = entries.length
      ? Math.round((entries.reduce((sum, entry) => sum + entry.mood, 0) / entries.length) * 10) / 10
      : 0;

    // Distribution 1-10
    const distribution: Record<number, number> = {};
    entries.forEach((entry) => { distribution[entry.mood] = (distribution[entry.mood] ?? 0) + 1; });

    // Trend: daily avg
    const byDay: Record<string, number[]> = {};
    entries.forEach((entry) => {
      const day = entry.created_at.slice(0, 10);
      if (!byDay[day]) byDay[day] = [];
      byDay[day].push(entry.mood);
    });
    const trend = Object.entries(byDay).map(([date, moods]) => ({
      date,
      avg: Math.round((moods.reduce((s: number, m: number) => s + m, 0) / moods.length) * 10) / 10,
    }));

    // Streak: consecutive days with at least 1 entry
    const days = Object.keys(byDay).sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().slice(0, 10);
    let check = today;
    for (const day of days) {
      if (day === check) {
        streak++;
        const d = new Date(check);
        d.setDate(d.getDate() - 1);
        check = d.toISOString().slice(0, 10);
      } else break;
    }

    return NextResponse.json({ ok: true, analytics: { weeklyAvg, streak, distribution, trend } });
  } catch (error) {
    return handleApiError(error);
  }
}
