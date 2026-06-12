"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Route } from "next";

import type { Role } from "@/lib/site";
import { isConsumerEmailDomain, signInSchema, signUpSchema } from "@/lib/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { verifyEmailDomain } from "@/lib/email-verify";
import {
  isPlatformAdminEmail,
  isValidAdminPortalCredentials,
} from "@/lib/auth/admin-portal";
import {
  isRetryableAdminPasswordSignInError,
  syncPlatformAdminSupabaseUser,
} from "@/lib/auth/sync-platform-admin";

export type ActionResult = { error: string } | { success: true };

const successResult: ActionResult = { success: true };
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 12;

export async function signInAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const result = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!result.success) {
    const msg = result.error.errors.map((e) => e.message).join(". ");
    return { error: msg };
  }

  const parsed = result.data;
  let finalRole: Role = (parsed.role as Role) || "student";
  let signedInEmail: string | undefined;

  if (parsed.role === "admin") {
    if (!isValidAdminPortalCredentials(parsed.email, parsed.password)) {
      return { error: "Invalid administrator credentials." };
    }
  }
  // NOTE: Domain verification is intentionally skipped for sign-in.
  // Users already exist in the database (either self-registered or CSV-provisioned).
  // The DNS check is only enforced during sign-up to prevent fake registrations.

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Authentication is unavailable until Supabase is configured." };
  }

  try {
    let { data: authData, error } = await supabase.auth.signInWithPassword({
      email: parsed.email,
      password: parsed.password,
    });

    const adminPortalOk =
      parsed.role === "admin" &&
      isValidAdminPortalCredentials(parsed.email, parsed.password);

    if (error && adminPortalOk && isRetryableAdminPasswordSignInError(error)) {
      const synced = await syncPlatformAdminSupabaseUser(parsed.email, parsed.password);
      if (!synced.ok) {
        console.error("Auth: Platform admin sync failed:", synced.error);
        return { error: synced.error };
      }
      const retry = await supabase.auth.signInWithPassword({
        email: parsed.email,
        password: parsed.password,
      });
      authData = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error("Auth: Login failed:", error.message);
      if (error.message.toLowerCase().includes("email not confirmed")) {
        return { error: "Please check your email and confirm your account before logging in." };
      }
      if (error.message.includes("429") || error.message.toLowerCase().includes("rate") || error.status === 429) {
        return { error: "Too many login attempts. Please wait a few minutes and try again." };
      }
      return { error: error.message };
    }

    if (authData?.user) {
      signedInEmail = authData.user.email ?? undefined;
      console.log("Auth: Login success for user:", authData.user.id);
      // Fetch actual role from profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();
      
      if (profileError) {
        console.error("Auth: Failed to fetch profile:", profileError.message);
      }

      if (profile) {
        finalRole = profile.role as Role;
        console.log("Auth: Resolved role from database:", finalRole);
      } else {
        console.log("Auth: No profile found, using form role:", finalRole);
      }

      const allowAdmin = isPlatformAdminEmail(signedInEmail);
      if (finalRole === "admin" && (!allowAdmin || parsed.role !== "admin")) {
        finalRole = "student";
      }
      if (parsed.role === "admin" && allowAdmin) {
        finalRole = "admin";
      }
    }
  } catch (err: any) {
    console.error("Auth: Unexpected error during sign-in:", err);
    if (err.message?.includes("429") || err.message?.includes("HTTP_429")) {
      return { error: "Too many login attempts. Please wait a few minutes and try again." };
    }
    return { error: "Authentication service is currently unavailable. Please check your connection." };
  }

  const store = await cookies();
  store.set("mindcampus-role", finalRole, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

  const destinationByRole: Record<Role, Route> = {
    student: "/dashboard",
    counselor: "/counselor",
    admin: "/admin",
    parent: "/parent",
  };
  redirect(destinationByRole[finalRole] || "/dashboard");
}

export async function signUpAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const result = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
  });

  if (!result.success) {
    const msg = result.error.errors.map((e) => e.message).join(". ");
    return { error: msg };
  }

  const parsed = result.data;
  const role = parsed.role as Role;
  let redirectToSigninAfter = false;

  // ── Server-side email domain verification ──
  const domainCheck = await verifyEmailDomain(parsed.email);
  if (!domainCheck.valid) {
    return { error: domainCheck.reason || "Please use a valid, real email address." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Authentication is unavailable until Supabase is configured." };
  }

  try {
    const adminClient = createSupabaseAdminClient();
    const { data: authData, error } = await adminClient.auth.admin.createUser({
      email: parsed.email,
      password: parsed.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.name,
      },
    });

    if (error) {
      console.error("Auth: Signup failed:", error.message);
      // Handle rate limiting
      if (error.message.includes("429") || error.message.toLowerCase().includes("rate") || error.status === 429) {
        return { error: "Too many signup attempts. Please wait a few minutes and try again." };
      }
      return { error: error.message };
    }

    if (authData?.user) {
      console.log("Auth: Signup success for user:", authData.user.id);

      // Best-effort profile creation — don't block signup if this fails
      try {
        let { data: inst } = await adminClient
          .from("institutions")
          .select("id")
          .eq("slug", "direct-consumer")
          .maybeSingle();

        if (!inst) {
          console.log("Auth: Creating default institution");
          const { data: newInst } = await adminClient
            .from("institutions")
            .insert({ name: "Direct Consumer Platform", slug: "direct-consumer" })
            .select("id")
            .maybeSingle();
          inst = newInst;
        }

        if (inst) {
          const { error: profileError } = await adminClient.from("profiles").insert({
            id: authData.user.id,
            institution_id: inst.id,
            full_name: parsed.name,
            role: role,
            auth_provider: "email",
          });

          if (profileError) {
            console.warn("Auth: Profile creation failed (non-blocking):", profileError.message);
          } else {
            console.log("Auth: Profile created successfully with role:", role);
          }
        }
      } catch (adminErr: any) {
        console.warn("Auth: Admin operations skipped:", adminErr.message);
      }

      try {
        const signInClient = (await createSupabaseServerClient()) || supabase;
        const { error: signInErr } = await signInClient.auth.signInWithPassword({
          email: parsed.email,
          password: parsed.password,
        });

        if (signInErr) {
          console.warn("Auth: Auto-signin after signup failed:", signInErr.message);
          redirectToSigninAfter = true;
        } else {
          console.log("Auth: Auto-signed in after signup");
        }
      } catch (autoErr: any) {
        console.warn("Auth: Auto-signin unexpected error:", autoErr?.message || autoErr);
        redirectToSigninAfter = true;
      }
    }
  } catch (err: any) {
    console.error("Auth: Unexpected error during sign-up:", err);
    if (err.message?.includes("429") || err.message?.includes("HTTP_429")) {
      return { error: "Too many signup attempts. Please wait a few minutes and try again." };
    }
    if (err.message?.includes("fetch") || err.code === "ENOTFOUND") {
      return { error: "Unable to connect to the authentication server. Please check your internet connection." };
    }
    return { error: err.message || "Registration service is currently unavailable." };
  }

  // If auto-signin failed earlier, redirect the user to sign-in (email prefilled).
  if (redirectToSigninAfter) {
    const store = await cookies();
    store.set("mindcampus-role", role, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: AUTH_COOKIE_MAX_AGE,
    });
    store.set("mindcampus-name", parsed.name, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: AUTH_COOKIE_MAX_AGE,
    });

    redirect(`/auth/sign-in?email=${encodeURIComponent(parsed.email)}&redirectTo=/dashboard`);
  }

  const store = await cookies();
  store.set("mindcampus-role", role, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
  store.set("mindcampus-name", parsed.name, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

  if (role === "counselor") {
    redirect("/counselor");
  } else if (role === "admin") {
    redirect("/admin");
  } else {
    redirect("/dashboard");
  }
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.delete("mindcampus-role");
  store.delete("mindcampus-name");
  redirect("/");
}

export async function updateAdminCredentialsAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const updates: { email?: string; password?: string } = {};
    if (email) updates.email = email;
    if (password) updates.password = password;
    if (Object.keys(updates).length > 0) {
      const { error } = await supabase.auth.updateUser(updates);
      if (error) {
        return { error: error.message };
      }
    }
  }

  redirect("/admin");
}

export async function forgotPasswordAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") || "").trim();
  if (!email) return { error: "Email is required." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase environment is not configured." };
  }

  const redirectTo = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/auth/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) return { error: error.message };

  return successResult;
}

export async function resetPasswordAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirmPassword) return { error: "Passwords do not match." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase environment is not configured." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  return successResult;
}

export async function resendVerificationAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get("email") || "").trim();
  if (!email) return { error: "Email is required." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase environment is not configured." };
  }

  const emailRedirectTo = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}/auth/callback`;
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo },
  });
  if (error) return { error: error.message };

  return successResult;
}

import { UserService } from "@/lib/services/user";

export async function completeOnboardingAction() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase not configured" };

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  try {
    await UserService.completeOnboarding(user.id, { profile_completed: true });
    
    const store = await cookies();
    store.set("mindcampus-profile-completed", "true", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: false,
    });

    redirect("/dashboard");
  } catch (error: any) {
    return { error: error.message };
  }
}
