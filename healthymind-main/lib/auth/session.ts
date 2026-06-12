import { cookies } from "next/headers";
import { cache } from "react";

import { demoUser } from "@/lib/demo-data";
import { roles, type Role } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppUser } from "@/types";

type ProfileRow = {
  full_name?: string | null;
  institution_id?: string | null;
  role?: string | null;
  profile_completed?: boolean | null;
  onboarded?: boolean | null;
};

function normalizeRole(value: unknown): Role | undefined {
  return typeof value === "string" && roles.includes(value as Role) ? (value as Role) : undefined;
}

const getCookieBackedDemoUser = cache(async (): Promise<AppUser> => {
  const store = await cookies();
  const role = normalizeRole(store.get("mindcampus-role")?.value);

  return role ? { ...demoUser, role } : demoUser;
});

const getProfile = cache(async (userId: string): Promise<ProfileRow | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const preferred = await supabase
    .from("profiles")
    .select("full_name,institution_id,role,profile_completed,onboarded")
    .eq("id", userId)
    .maybeSingle();

  if (!preferred.error) {
    return preferred.data as ProfileRow | null;
  }

  const fallback = await supabase
    .from("profiles")
    .select("full_name,institution_id,role")
    .eq("id", userId)
    .maybeSingle();

  return fallback.error ? null : (fallback.data as ProfileRow | null);
});

export const getCurrentUser = cache(async (): Promise<AppUser> => {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return getCookieBackedDemoUser();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isDemoAllowed = process.env.ALLOW_DEMO_AUTH === "true" || process.env.NODE_ENV === "development";

  if (!user) {
    if (isDemoAllowed) {
      return getCookieBackedDemoUser();
    }
    // Fail Closed in production
    throw new Error("Authentication required");
  }

  const store = await cookies();
  const profile = await getProfile(user.id);
  const role =
    normalizeRole(profile?.role) ??
    normalizeRole(user.app_metadata?.role) ??
    normalizeRole(user.user_metadata?.role) ??
    normalizeRole(store.get("mindcampus-role")?.value) ??
    "student";
  const profileCompleted =
    store.get("mindcampus-profile-completed")?.value === "true" ||
    profile?.profile_completed === true ||
    profile?.onboarded === true;
  const displayName =
    profile?.full_name ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "MindCampus user";

  return {
    id: user.id,
    name: displayName,
    email: user.email ?? "",
    role,
    institution: profile?.institution_id ? "MindCampus institution" : "MindCampus",
    institutionId: profile?.institution_id ?? undefined,
    profileCompleted,
  };
});

export async function hasRole(allowed: Role[]) {
  const user = await getCurrentUser();
  return allowed.includes(user.role);
}
