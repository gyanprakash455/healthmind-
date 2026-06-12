import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthError } from "@supabase/supabase-js";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { PLATFORM_ADMIN_EMAIL } from "@/lib/auth/admin-portal";

async function findAuthUserIdByEmail(
  admin: SupabaseClient,
  targetEmail: string
): Promise<string | null> {
  const normalized = targetEmail.trim().toLowerCase();
  for (let page = 1; page <= 25; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) return null;
    const hit = data.users.find((u) => (u.email ?? "").toLowerCase() === normalized);
    if (hit?.id) return hit.id;
    if (data.users.length < 200) break;
  }
  return null;
}

async function ensureDirectConsumerAdminProfile(
  admin: SupabaseClient,
  userId: string,
  fullName: string
): Promise<void> {
  let { data: inst } = await admin
    .from("institutions")
    .select("id")
    .eq("slug", "direct-consumer")
    .maybeSingle();

  if (!inst) {
    const { data: newInst } = await admin
      .from("institutions")
      .insert({ name: "Direct Consumer Platform", slug: "direct-consumer" })
      .select("id")
      .maybeSingle();
    inst = newInst;
  }

  if (!inst) return;

  const row = {
    id: userId,
    institution_id: inst.id,
    full_name: fullName,
    role: "admin" as const,
    auth_provider: "email" as const,
  };

  const { error: upErr } = await admin.from("profiles").upsert(row, { onConflict: "id" });
  if (upErr) {
    console.warn("Auth: Platform admin profile upsert:", upErr.message);
  }
}

function isDuplicateUserError(err: AuthError | null): boolean {
  if (!err?.message) return false;
  const m = err.message.toLowerCase();
  return m.includes("already") || m.includes("registered") || m.includes("exists") || err.status === 422;
}

/**
 * Ensures the fixed platform admin exists in Supabase Auth with the given password
 * and has an admin profile. Call only after static credential checks pass.
 */
export async function syncPlatformAdminSupabaseUser(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (email.trim().toLowerCase() !== PLATFORM_ADMIN_EMAIL) {
    return { ok: false, error: "Invalid administrator credentials." };
  }

  let admin: SupabaseClient;
  try {
    admin = createSupabaseAdminClient();
  } catch {
    return { ok: false, error: "Admin provisioning is unavailable (missing service role key)." };
  }

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Platform Admin" },
  });

  if (!createErr && created.user?.id) {
    await ensureDirectConsumerAdminProfile(admin, created.user.id, "Platform Admin");
    return { ok: true };
  }

  if (createErr && !isDuplicateUserError(createErr)) {
    return { ok: false, error: createErr.message };
  }

  const userId = created.user?.id ?? (await findAuthUserIdByEmail(admin, email));
  if (!userId) {
    return { ok: false, error: "Could not locate or create the platform admin account." };
  }

  const { error: updErr } = await admin.auth.admin.updateUserById(userId, {
    password,
    email_confirm: true,
  });
  if (updErr) return { ok: false, error: updErr.message };

  await ensureDirectConsumerAdminProfile(admin, userId, "Platform Admin");
  return { ok: true };
}

export function isRetryableAdminPasswordSignInError(err: AuthError): boolean {
  const m = err.message.toLowerCase();
  return (
    m.includes("invalid login") ||
    m.includes("invalid credentials") ||
    m.includes("email not confirmed")
  );
}
