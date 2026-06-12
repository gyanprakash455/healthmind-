import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { BillingService } from "@/lib/services/billing.service";
import { cookies } from "next/headers";
import type { Role } from "@/lib/site";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const role = (requestUrl.searchParams.get("role") || "student") as Role;
  const plan = requestUrl.searchParams.get("plan");

  let next = "/dashboard";
  if (role === "counselor") next = "/counselor";
  if (role === "admin") next = "/admin";

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      try {
        console.log("OAuth: Exchanging code for session...");
        const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code);
        
        if (error) {
          console.error("OAuth: Exchange failed:", error.message);
          return NextResponse.redirect(new URL(`/auth/sign-in?error=${encodeURIComponent(error.message)}`, request.url));
        }

        if (session?.user) {
          console.log("OAuth: Session established for user:", session.user.id);
          const adminClient = createSupabaseAdminClient();
          
          // Ensure profile exists with the selected role
          const { data: profile, error: profileError } = await adminClient
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .maybeSingle();

          if (profileError) {
            console.error("OAuth: Profile fetch error:", profileError.message);
          }

          if (!profile) {
            console.log("OAuth: Profile missing, creating new profile with role:", role);
            let { data: inst } = await adminClient
              .from("institutions")
              .select("id")
              .eq("slug", "direct-consumer")
              .maybeSingle();

            if (!inst) {
              console.log("OAuth: Creating default institution");
              const { data: newInst } = await adminClient
                .from("institutions")
                .insert({
                  name: "Direct Consumer Platform",
                  slug: "direct-consumer",
                })
                .select("id")
                .maybeSingle();
              inst = newInst;
            }

            if (inst) {
              const { error: insertError } = await adminClient.from("profiles").insert({
                id: session.user.id,
                institution_id: inst.id,
                full_name: session.user.user_metadata.full_name || session.user.email?.split("@")[0] || "User",
                role: role,
                auth_provider: session.user.app_metadata.provider || "oauth",
              });
              
              if (insertError) {
                console.error("OAuth: Profile creation failed:", insertError.message);
              } else {
                console.log("OAuth: Profile created successfully");
              }
            }
          }

          const finalRole = profile?.role || role;
          console.log("OAuth: Resolved role:", finalRole);

          // Set role cookie for client-side routing
          const store = await cookies();
          store.set("mindcampus-role", finalRole, {
            path: "/",
            maxAge: 60 * 60 * 12,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
          });

          // Activate trial if plan specified
          if (plan === "starter") {
            try {
              console.log("OAuth: Activating starter trial");
              await BillingService.activateTrial(session.user.id, "starter");
            } catch (trialErr) {
              console.error("OAuth: Trial activation failed:", trialErr);
            }
          }
          
          // Final destination based on actual profile role or selected role
          if (finalRole === "counselor") next = "/counselor";
          else if (finalRole === "admin") next = "/admin";
          else next = "/dashboard";
          
          console.log("OAuth: Redirecting to:", next);
        }
      } catch (err: any) {
        console.error("OAuth: Unexpected error in callback:", err);
        return NextResponse.redirect(new URL(`/auth/sign-in?error=${encodeURIComponent("An unexpected error occurred during OAuth login.")}`, request.url));
      }
    }
  }

  const response = NextResponse.redirect(new URL(next, request.url));
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}
