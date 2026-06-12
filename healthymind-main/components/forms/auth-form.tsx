"use client";

import { useActionState, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/lib/auth/actions";
import { getZodErrorMessage, signInSchema, signUpSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";

type AuthAction = (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;

type AuthFormProps = {
  action: AuthAction;
  mode: "sign-in" | "sign-up";
};

const initialState: ActionResult = { success: true };

export function AuthForm({ action, mode }: AuthFormProps) {
  const searchParams = useSearchParams();
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"student" | "counselor" | null>(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "student" || roleParam === "counselor") return roleParam;
    return mode === "sign-in" ? "student" : null;
  });
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [showRoleError, setShowRoleError] = useState(false);
  const [clientValidationError, setClientValidationError] = useState<string | null>(null);
  const [pendingProvider, setPendingProvider] = useState<"google" | "twitter" | "facebook" | null>(null);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) setEmail(emailParam);
    
    const roleParam = searchParams.get("role");
    if (roleParam === "student" || roleParam === "counselor") {
      setSelectedRole(roleParam);
    }
  }, [searchParams]);

  const errorMessage = state && "error" in state ? state.error : null;
  const authSchema = mode === "sign-in" ? signInSchema : signUpSchema;

  const handleOAuthLogin = async (provider: "google" | "twitter" | "facebook", roleOverride?: "student" | "counselor") => {
    const roleToUse = roleOverride || selectedRole;
    
    if (!roleToUse) {
      setPendingProvider(provider);
      return;
    }
    
    setPendingProvider(null);
    setShowRoleError(false);
    setOauthLoading(true);
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      alert(
        "Authentication is currently in demo mode. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file to enable real OAuth login."
      );
      setOauthLoading(false);
      return;
    }

    const redirectTo = `${window.location.origin}/auth/callback?role=${roleToUse}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
      },
    });

    if (error) {
      alert(error.message);
      setOauthLoading(false);
    }
  };

  const loading = isPending || oauthLoading;

  return (
    <div className="w-full relative">
      {/* Role Selection Modal Overlay */}
      {pendingProvider && (
        <div className="absolute inset-0 z-50 flex items-center justify-center -m-4 sm:-m-8 lg:-m-10 bg-white/60 dark:bg-slate-950/60 backdrop-blur-md rounded-[2rem] animate-in fade-in zoom-in-95 duration-200">
          <div className="w-full max-w-sm p-6 space-y-6 text-center">
            <div className="space-y-2">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                How would you like to join?
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Please select your role to continue with {pendingProvider.charAt(0).toUpperCase() + pendingProvider.slice(1)}.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => handleOAuthLogin(pendingProvider, "student")}
                className="group relative flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                  <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="font-bold text-slate-900 dark:text-white">Join as Student</div>
                  <div className="text-xs text-slate-500">Access your mental health dashboard</div>
                </div>
              </button>

              <button
                onClick={() => handleOAuthLogin(pendingProvider, "counselor")}
                className="group relative flex items-center gap-4 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                  <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="text-left">
                  <div className="font-bold text-slate-900 dark:text-white">Join as Counselor</div>
                  <div className="text-xs text-slate-500">Professional dashboard & tools</div>
                </div>
              </button>
            </div>

            <button
              onClick={() => setPendingProvider(null)}
              className="text-sm font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Role Selection – Premium Toggle */}
      <div id="role-selection-area" className={cn("mb-8 space-y-3 transition-all duration-300 p-1 rounded-2xl", showRoleError && "bg-red-50 dark:bg-red-950/20 ring-2 ring-red-500/20")}>
        <div className="flex justify-between items-center px-1">
          <label className={cn("text-xs font-bold uppercase tracking-widest transition-colors", showRoleError ? "text-red-600 dark:text-red-400" : "text-slate-500 dark:text-slate-400")}>
            Select Your Role {showRoleError && <span className="ml-2 normal-case font-medium">— Please select one to continue</span>}
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
          <button
            type="button"
            onClick={() => {
              setSelectedRole("student");
              setShowRoleError(false);
            }}
            className={cn(
              "flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all duration-300 gap-1",
              selectedRole === "student"
                ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            <span className="text-sm font-bold">Student</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedRole("counselor");
              setShowRoleError(false);
            }}
            className={cn(
              "flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all duration-300 gap-1",
              selectedRole === "counselor"
                ? "bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            <span className="text-sm font-bold">Counselor</span>
          </button>
        </div>
        {!showRoleError && (
          <p className="text-[10px] text-center text-slate-400 italic animate-in fade-in duration-500">
            This role determines your personalized dashboard experience.
          </p>
        )}
      </div>

      {/* Social login – unified 3-column grid */}
      <div className="grid grid-cols-3 gap-3">
        <Button
          variant="outline"
          type="button"
          onClick={() => handleOAuthLogin("google")}
          disabled={loading}
          className="w-full flex flex-col items-center justify-center gap-1.5 font-semibold h-14 rounded-xl transition-all hover:shadow-sm text-xs"
        >
          <svg className="size-5 shrink-0" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          <span className="text-slate-600 dark:text-slate-400">Google</span>
        </Button>

        <Button
          variant="outline"
          type="button"
          onClick={() => handleOAuthLogin("twitter")}
          disabled={loading}
          className="w-full flex flex-col items-center justify-center gap-1.5 font-semibold h-14 rounded-xl transition-all hover:shadow-sm text-xs"
        >
          <svg className="size-5 shrink-0 text-black dark:text-white" fill="currentColor" viewBox="0 0 300 300">
            <path d="M178.57 127.15L290.27 0h-26.46l-97.03 110.38L89.34 0H0l117.13 166.93L0 300h26.46l102.41-116.59L218.66 300H300L178.57 127.15zm-36.26 41.26l-11.87-16.61L36.13 19.53h40.69l76.17 106.69 11.87 16.61 99.04 138.62h-40.69l-80.9-113.04z" />
          </svg>
          <span className="text-slate-600 dark:text-slate-400">X</span>
        </Button>

        <Button
          variant="outline"
          type="button"
          onClick={() => handleOAuthLogin("facebook")}
          disabled={loading}
          className="w-full flex flex-col items-center justify-center gap-1.5 font-semibold h-14 rounded-xl transition-all hover:shadow-sm text-xs"
        >
          <svg className="size-5 shrink-0" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
          </svg>
          <span className="text-slate-600 dark:text-slate-400">Facebook</span>
        </Button>
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-widest font-semibold">
          <span className="bg-white/80 dark:bg-slate-900/80 px-4 text-slate-500 rounded-full backdrop-blur-md">
            Or continue with email
          </span>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          setClientValidationError(null);
          setShowRoleError(false);

          const formElement = e.currentTarget as HTMLFormElement;
          const formData = new FormData(formElement);
          const validation = authSchema.safeParse({
            name: mode === "sign-up" ? formData.get("name") : undefined,
            email: formData.get("email"),
            password: formData.get("password"),
            role: formData.get("role"),
          });

          if (!validation.success) {
            e.preventDefault();
            setClientValidationError(getZodErrorMessage(validation.error));
            const hasRoleError = validation.error.issues.some((issue) => issue.path[0] === "role");
            setShowRoleError(hasRoleError);
            if (hasRoleError) {
              document.getElementById("role-selection-area")?.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            return;
          }
        }}
        action={formAction}
        className="space-y-5"
      >
        {mode === "sign-up" && (
          <div className="space-y-2 text-left">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
              Full Name
            </label>
            <Input
              name="name"
              placeholder="John Doe"
              required
              minLength={2}
              className="h-12 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus-visible:ring-blue-500/50"
            />
          </div>
        )}

        <div className="space-y-2 text-left">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
            Email Address
          </label>
          <Input
            name="email"
            type="email"
            placeholder="name@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus-visible:ring-blue-500/50"
          />
        </div>

        <div className="space-y-2 text-left">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1">
            Password
          </label>
          <Input
            name="password"
            type="password"
            placeholder="••••••••"
            required
            minLength={mode === "sign-up" ? 8 : 1}
            className="h-12 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 focus-visible:ring-blue-500/50"
          />
          {mode === "sign-up" && (
            <p className="text-xs text-slate-500 ml-1">Minimum 8 characters</p>
          )}
        </div>

        <input type="hidden" name="role" value={selectedRole || ""} />

        {/* Server-side error message */}
        {clientValidationError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {clientValidationError}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMessage}
          </div>
        )}

        <Button
          disabled={loading}
          className="mt-8 w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xl shadow-blue-500/25 transition-all active:scale-[0.98] font-semibold text-base border-0"
        >
          {loading
            ? "Please wait…"
            : mode === "sign-in"
            ? "Sign In"
            : "Create Account"}
        </Button>
      </form>

      {mode === "sign-in" && (
        <div className="mt-8 text-center">
          <Link
            href="/auth/admin-login"
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors group"
          >
            <span className="bg-slate-100 dark:bg-slate-800/80 rounded-full px-4 py-1.5 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors flex items-center gap-2 border border-slate-200 dark:border-slate-700/50">
              <svg
                className="size-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Admin Portal Access →
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
