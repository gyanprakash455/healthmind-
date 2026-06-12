import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard } from "@/lib/api-guard";
import { z } from "zod";

const reminderSchema = z.object({
  title: z.string().min(1).max(200),
  remind_at: z.string().datetime(),
  repeat: z.enum(["none", "daily", "weekly"]).optional().default("none"),
  type: z.enum(["mood", "journal", "goal", "appointment", "general"]).optional().default("general"),
});

import { EventBus } from "@/lib/core/events/event-bus";
import { metrics } from "@/lib/core/obs/metrics";
import { handleError } from "@/lib/core/errors";

// GET /api/reminders
export async function GET(request: Request) {
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ ok: true, reminders: [] });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("reminders")
      .select("id, title, remind_at, repeat, type, created_at")
      .eq("user_id", user.id)
      .gte("remind_at", new Date().toISOString())
      .order("remind_at", { ascending: true });

    if (error) throw error;
    return NextResponse.json({ ok: true, reminders: data ?? [] });
  } catch (error) {
    handleError(error, correlationId);
    metrics.inc("error_count", { route: "/api/reminders", method: "GET" });
    return handleApiError(error);
  }
}

// POST /api/reminders
export async function POST(request: Request) {
  const correlationId = request.headers.get("x-correlation-id") || Math.random().toString(36).substring(7);
  try {
    const guarded = await withApiGuard({
      request,
      schema: reminderSchema,
      rateLimit: { keyPrefix: "reminders" },
    });
    if (!guarded.ok) return guarded.response;

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        ok: true,
        reminder: { id: crypto.randomUUID(), ...guarded.data, created_at: new Date().toISOString() },
      });
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("reminders")
      .insert({ user_id: user.id, ...guarded.data })
      .select()
      .single();

    if (error) throw error;

    await EventBus.publish("USER_ACTION", {
      route: "/api/reminders",
      userId: user.id,
      payload: guarded.data,
      correlationId
    });

    return NextResponse.json({ ok: true, reminder: data });
  } catch (error) {
    handleError(error, correlationId);
    metrics.inc("error_count", { route: "/api/reminders", method: "POST" });
    return handleApiError(error);
  }
}
