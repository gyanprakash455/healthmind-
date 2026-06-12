import { createClient } from "@supabase/supabase-js";

/**
 * Supabase Admin Client
 * Uses the SERVICE_ROLE_KEY to bypass Row Level Security.
 * ONLY for use in secure server-side contexts (API routes, handlers, scripts).
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase Admin environment variables");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
