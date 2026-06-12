import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard, withContext } from "@/lib/api-guard";
import { z } from "zod";
import { orchestrator } from "@/lib/services/orchestrator";
import { ApiHelper } from "@/lib/api-helper";

const journalSchema = z.object({
  content: z.string().min(1).max(10000),
  mood: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string()).optional().default([]),
});

// GET /api/journal?q=...&tag=...&from=...&to=...
export async function GET(request: Request) {
  return withContext(async () => {
    try {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: true, entries: [] });
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

      const { searchParams } = new URL(request.url);
      const q = searchParams.get("q") || "";
      const tag = searchParams.get("tag") || "";
      const from = searchParams.get("from") || "";
      const to = searchParams.get("to") || "";

      let query = supabase
        .from("journal_entries")
        .select("id, content, mood, tags, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (q) query = query.ilike("content", `%${q}%`);
      if (tag) query = query.contains("tags", [tag]);
      if (from) query = query.gte("created_at", from);
      if (to) query = query.lte("created_at", to);

      const { data, error } = await query;
      if (error) throw error;

      return NextResponse.json({ ok: true, entries: data ?? [] });
    } catch (error) {
      return handleApiError(error);
    }
  });
}

// POST /api/journal
export async function POST(request: Request) {
  return withContext(async () => {
    return ApiHelper.handle(async () => {
      const guarded = await withApiGuard({
        request,
        schema: journalSchema,
        rateLimit: { keyPrefix: "journal" },
      });
      if (!guarded.ok) return guarded.response;

      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase client not available");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return ApiHelper.error("Unauthorized", "AUTH_REQUIRED", 401);

      const { data, error } = await supabase
        .from("journal_entries")
        .insert({ user_id: user.id, ...guarded.data })
        .select()
        .single();

      if (error) throw error;

      // 2. Orchestration Layer: Process Signal (Unified Pipeline)
      const result = await orchestrator.processSignal(
        user.id, 
        user.user_metadata?.institution_id || "system", 
        "journal", 
        data.content, 
        { mood: data.mood }
      );

      return ApiHelper.success({
        entry: data,
        riskLevel: result.risk.level,
        analysis: result.analysis
      });
    });
  });
}
