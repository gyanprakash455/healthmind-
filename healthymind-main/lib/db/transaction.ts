import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Transaction utility for executing multiple DB operations.
 * Since Supabase JS client doesn't support traditional multi-statement transactions directly,
 * we use this wrapper to provide a consistent interface for future migration 
 * or for complex logic that might use RPC calls for true atomicity.
 */
export async function withTransaction<T>(
  callback: (supabase: any) => Promise<T>
): Promise<T> {
  const supabase = await createSupabaseServerClient();
  
  // Logical transaction block
  try {
    const result = await callback(supabase);
    return result;
  } catch (error) {
    console.error("[Transaction] Error executing transaction:", error);
    throw error;
  }
}
