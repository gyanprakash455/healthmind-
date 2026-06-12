import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { z } from "zod";

const apptSchema = z.object({
  student_id: z.string().uuid(),
  scheduled_at: z.string().datetime(),
  duration_minutes: z.number().int().min(15).max(120).optional().default(50),
  type: z.enum(["in_person", "video", "phone"]).optional().default("in_person"),
  location: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["confirmed", "cancelled", "completed", "no_show"]).optional(),
  scheduled_at: z.string().datetime().optional(),
  notes: z.string().optional(),
});

// GET /api/appointments
export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true, appointments: [] });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("appointments")
      .select("id, student_id, scheduled_at, duration_minutes, type, location, status, notes, created_at")
      .eq("counselor_id", user.id)
      .gte("scheduled_at", new Date().toISOString().slice(0, 10))
      .order("scheduled_at", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ ok: true, appointments: data ?? [] });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/appointments
export async function POST(request: Request) {
  try {
    const guarded = await withApiGuard({
      request,
      schema: apptSchema,
      rateLimit: { keyPrefix: "appt" },
    });
    if (!guarded.ok) return guarded.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        appointment: { id: crypto.randomUUID(), ...guarded.data, status: "confirmed", created_at: new Date().toISOString() },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("appointments")
      .insert({ counselor_id: user.id, ...guarded.data, status: "confirmed" })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, appointment: data });
  } catch (error) {
    return handleApiError(error);
  }
}

// PATCH /api/appointments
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
      .from("appointments")
      .update(updates)
      .eq("id", id)
      .eq("counselor_id", user.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ ok: true, appointment: data });
  } catch (error) {
    return handleApiError(error);
  }
}
