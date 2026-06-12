import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { z } from "zod";

const noteSchema = z.object({
  student_id: z.string().uuid(),
  content: z.string().min(1).max(10000),
  note_type: z.enum(["soap", "clinical", "private", "followup"]).optional().default("clinical"),
  follow_up_at: z.string().datetime().optional(),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  content: z.string().min(1).max(10000).optional(),
  follow_up_at: z.string().datetime().optional(),
});

// GET /api/notes?student_id=...&q=...
export async function GET(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true, notes: [] });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("student_id") || "";
    const q = searchParams.get("q") || "";

    let query = supabase
      .from("counselor_notes")
      .select("id, student_id, content, note_type, follow_up_at, created_at")
      .eq("counselor_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (studentId) query = query.eq("student_id", studentId);
    if (q) query = query.ilike("content", `%${q}%`);

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ ok: true, notes: data ?? [] });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/notes
export async function POST(request: Request) {
  try {
    const guarded = await withApiGuard({
      request,
      schema: noteSchema,
      rateLimit: { keyPrefix: "notes" },
    });
    if (!guarded.ok) return guarded.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        note: { id: crypto.randomUUID(), ...guarded.data, created_at: new Date().toISOString() },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("counselor_notes")
      .insert({ counselor_id: user.id, ...guarded.data })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, note: data });
  } catch (error) {
    return handleApiError(error);
  }
}

// PATCH /api/notes
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });

    const { id, ...updates } = parsed.data;
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("counselor_notes")
      .update(updates)
      .eq("id", id)
      .eq("counselor_id", user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, note: data });
  } catch (error) {
    return handleApiError(error);
  }
}
