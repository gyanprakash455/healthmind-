import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/dashboard/app-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { EntitlementProvider } from "@/components/subscription/EntitlementContext";
import "@/lib/core/boot";

import { getServerEntitlements } from "@/lib/subscription/server";

/**
 * AUTHENTICATED LAYOUT — SSR Auth Guard
 *
 * This is the SSR-layer defense-in-depth check. The middleware provides the
 * first layer of protection (fast, edge-side). This layout provides the
 * second layer (authoritative, server-side) before any page content renders.
 *
 * IMPORTANT: This does NOT duplicate middleware logic.
 * Middleware  → stateless, edge-safe, cookie refresh + minimal redirect
 * This layout → stateful, SSR-safe, authoritative user resolution
 */
export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Parallelize authoritative session check and entitlement resolution
  // This eliminates the async waterfall in the authenticated request lifecycle.
  const [user, entitlements] = await Promise.all([
    getCurrentUser(),
    getServerEntitlements(),
  ]);

  // Hard redirect at SSR layer if no valid session exists.
  // Middleware handles the first layer, this layout provides defense-in-depth.
  if (!user || user.id === "demo-user-id" && process.env.NODE_ENV === "production") {
    redirect("/auth/sign-in");
  }

  return (
    <EntitlementProvider initialData={entitlements}>
      <AppShell user={user}>{children}</AppShell>
    </EntitlementProvider>
  );
}
