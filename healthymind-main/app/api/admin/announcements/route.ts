import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { z } from "zod";

const announcementSchema = z.object({
  title: z.string().min(1).max(255),
  body: z.string().min(1).max(5000),
  target: z.enum(["all", "students", "counselors"]).optional().default("all"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
});

// GET /api/admin/announcements
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true, announcements: [] });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, body, target, priority, created_at")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;
    return NextResponse.json({ ok: true, announcements: data ?? [] });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/admin/announcements
export async function POST(request: Request) {
  try {
    const guarded = await withApiGuard({
      request,
      schema: announcementSchema,
      rateLimit: { keyPrefix: "announcements" },
    });
    if (!guarded.ok) return guarded.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        announcement: { id: crypto.randomUUID(), ...guarded.data, created_at: new Date().toISOString() },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    // Get user's institution_id
    const { data: profile } = await supabase
      .from("profiles")
      .select("institution_id")
      .eq("id", user.id)
      .single();

    const { data, error } = await supabase
      .from("announcements")
      .insert({
        ...guarded.data,
        created_by: user.id,
        institution_id: profile?.institution_id,
        sent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, announcement: data });
  } catch (error) {
    return handleApiError(error);
  }
}
