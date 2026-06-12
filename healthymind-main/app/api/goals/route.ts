import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { z } from "zod";

const goalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().default(""),
  target_days: z.number().int().min(1).max(365).optional().default(30),
  category: z.string().optional().default("general"),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  completed_today: z.boolean().optional(),
  streak: z.number().int().min(0).optional(),
  status: z.enum(["active", "completed", "paused"]).optional(),
});

// GET /api/goals
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true, goals: [] });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("goals")
      .select("id, title, description, target_days, category, streak, status, completed_today, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ ok: true, goals: data ?? [] });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/goals
export async function POST(request: Request) {
  try {
    const guarded = await withApiGuard({
      request,
      schema: goalSchema,
      rateLimit: { keyPrefix: "goals" },
    });
    if (!guarded.ok) return guarded.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        goal: { id: crypto.randomUUID(), ...guarded.data, streak: 0, status: "active", created_at: new Date().toISOString() },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("goals")
      .insert({ user_id: user.id, ...guarded.data, streak: 0, status: "active" })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, goal: data });
  } catch (error) {
    return handleApiError(error);
  }
}

// PATCH /api/goals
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
      .from("goals")
      .update(updates)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, goal: data });
  } catch (error) {
    return handleApiError(error);
  }
}
