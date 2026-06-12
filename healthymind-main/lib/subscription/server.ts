import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/session";
import { PLAN_FEATURES } from "@/config/pricing";

export interface ServerEntitlements {
  features: string[];
  source: string;
  rawEntitlements: any[];
}

export async function getServerEntitlements(): Promise<ServerEntitlements> {
  try {
    const user = await getCurrentUser();
    
    // Default features for unauthenticated or demo users
    if (!user || (user.id === "demo-user-id" && process.env.NODE_ENV !== "production")) {
      return {
        features: PLAN_FEATURES.free,
        source: "free_dev",
        rawEntitlements: [],
      };
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return { features: [], source: "error", rawEntitlements: [] };

    // Fetch both explicit entitlements and profile plan status
    const [entitlementsRes, profileRes] = await Promise.all([
      supabase.from("entitlements").select("feature_key, source, expires_at").eq("user_id", user.id),
      supabase.from("profiles").select("current_plan, entitlement_source, trial_ends_at").eq("id", user.id).maybeSingle(),
    ]);

    const entitlements = entitlementsRes.data || [];
    const profile = profileRes.data;

    const features = new Set<string>();
    
    // Add explicitly assigned features
    entitlements.forEach((e: any) => {
      if (!e.expires_at || new Date(e.expires_at) > new Date()) {
        features.add(e.feature_key);
      }
    });

    let resolvedSource = "free";

    if (profile) {
      const plan = (profile.current_plan || "free").toLowerCase();
      resolvedSource = profile.entitlement_source || "direct";

      // Trial handling: upgrade to Pro features if trial is active
      const isTrialing = profile.trial_ends_at && new Date(profile.trial_ends_at) > new Date();
      
      const targetPlan = isTrialing ? "pro" : plan;
      if (isTrialing) resolvedSource = "trial";

      // Map plan to features
      const planFeatures = PLAN_FEATURES[targetPlan] || PLAN_FEATURES.free;
      planFeatures.forEach(f => features.add(f));

      // University source special handling (Enterprise Student)
      if (resolvedSource === "university" || plan === "university" || plan === "enterprise_student") {
        PLAN_FEATURES.enterprise_student.forEach(f => features.add(f));
        resolvedSource = "university";
      }
    }

    return {
      features: Array.from(features),
      source: resolvedSource,
      rawEntitlements: entitlements,
    };
  } catch (error) {
    console.error("Error fetching server entitlements:", error);
    return { features: [], source: "error", rawEntitlements: [] };
  }
}
