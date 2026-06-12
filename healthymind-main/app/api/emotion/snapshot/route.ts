import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { handleApiError, withContext } from "@/lib/api-guard";
import { EmotionService } from "@/lib/services/emotion";

export async function GET() {
  return withContext(async () => {
    try {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not initialized" }, { status: 500 });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

      const data = await EmotionService.getDashboardSnapshot(user.id);
      return NextResponse.json(data);
    } catch (error) {
      return handleApiError(error);
    }
  });
}
