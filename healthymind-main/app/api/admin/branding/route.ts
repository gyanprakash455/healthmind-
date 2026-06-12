import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withApiGuard, withContext } from "@/lib/api-guard";
import { z } from "zod";
import { TenantGuard } from "@/lib/security/tenant-guard";

const brandingSchema = z.object({
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  platform_name: z.string().min(1).max(100).optional(),
  crisis_hotline: z.string().optional(),
  logo_url: z.string().url().optional(),
  dark_logo_url: z.string().url().optional(),
  welcome_message: z.string().max(500).optional(),
});

// GET /api/admin/branding
export async function GET() {
  return withContext(async () => {
    try {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: true, branding: null });
      
      const context = await TenantGuard.fromSession();

      const { data, error } = await supabase
        .from("branding_configs")
        .select("*")
        .eq("institution_id", context.tenantId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return NextResponse.json({ ok: true, branding: data ?? null });
    } catch (error) {
      return handleApiError(error);
    }
  });
}

// POST /api/admin/branding
export async function POST(request: Request) {
  return withContext(async () => {
    try {
      const guarded = await withApiGuard({
        request,
        schema: brandingSchema,
        rateLimit: { keyPrefix: "branding" },
      });
      if (!guarded.ok) return guarded.response;

      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: true });

      const context = await TenantGuard.fromSession();

      const { data, error } = await supabase
        .from("branding_configs")
        .upsert(
          { institution_id: context.tenantId, ...guarded.data, updated_at: new Date().toISOString() },
          { onConflict: "institution_id" }
        )
        .select()
        .single();

      if (error) throw error;
      return NextResponse.json({ ok: true, branding: data });
    } catch (error) {
      return handleApiError(error);
    }
  });
}
