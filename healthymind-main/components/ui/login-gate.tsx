"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoginModal } from "@/components/ui/login-modal-context";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getZodErrorMessage, signInSchema, signUpSchema } from "@/lib/validation";

function hasRoleCookie() {
  if (typeof document === "undefined") return false;
  return document.cookie.split(";").some((c) => c.trim().startsWith("mindcampus-role="));
}

export function LoginGate() {
  const { isOpen, openLoginModal, closeLoginModal } = useLoginModal();
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pendingProvider, setPendingProvider] = useState<"google" | "twitter" | "facebook" | null>(null);

  /* ── Auto-show every 30 seconds for unauthenticated users ── */
  useEffect(() => {
    if (hasRoleCookie()) return;

    const interval = setInterval(() => {
      if (!hasRoleCookie()) {
        openLoginModal();
      }
    }, 20000); // 20 seconds

    return () => clearInterval(interval);
  }, [openLoginModal]);

  /* ── Sync context → local visibility with animation ── */
  useEffect(() => {
    if (isOpen) {
      setVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimating(true));
      });
    } else {
      setAnimating(false);
      const t = setTimeout(() => {
        setVisible(false);
        setPendingProvider(null); // Reset choice on close
      }, 500);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  function handleClose() {
    closeLoginModal();
  }

  async function handleOAuth(provider: "google" | "twitter" | "facebook", roleOverride?: string) {
    if (!roleOverride) {
      setPendingProvider(provider);
      return;
    }
    
    setPendingProvider(null);
    setLoading(true);
    setError("");
    
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("OAuth unavailable in demo mode — please use email/password.");
      setLoading(false);
      return;
    }
    
    const redirectTo = `${window.location.origin}/auth/callback?role=${roleOverride}`;
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
      },
    });

    if (oauthErr) {
      setError(oauthErr.message);
      setLoading(false);
    }
  }

  async function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    const role = mode === "sign-in"
      ? (form.elements.namedItem("role") as HTMLSelectElement).value
      : "student";
    const name = mode === "sign-up"
      ? (form.elements.namedItem("name") as HTMLInputElement)?.value ?? ""
      : "";

    const validation = (mode === "sign-in" ? signInSchema : signUpSchema).safeParse({
      email,
      password,
      role,
      name: mode === "sign-up" ? name : undefined,
    });

    if (!validation.success) {
      setError(getZodErrorMessage(validation.error));
      setLoading(false);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      if (mode === "sign-in") {
        const { data: authData, error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) { setError(err.message); setLoading(false); return; }
        
        if (authData?.user) {
          // Fetch actual role from profile
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", authData.user.id)
            .single();
          
          const finalRole = profile?.role || role;
          
          // Set role and name cookies
          document.cookie = `mindcampus-role=${finalRole}; path=/; max-age=${60 * 60 * 12}`;
          if (authData.user.user_metadata?.full_name) {
            document.cookie = `mindcampus-name=${authData.user.user_metadata.full_name}; path=/; max-age=${60 * 60 * 12}`;
          }
          
          const dest: Record<string, string> = { student: "/dashboard", counselor: "/counselor", admin: "/admin" };
          window.location.href = dest[finalRole] ?? "/dashboard";
          return;
        }
      } else {
        const { data: authData, error: err } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name } },
        });
        if (err) { setError(err.message); setLoading(false); return; }

        if (authData?.user) {
          let { data: inst } = await supabase
            .from("institutions")
            .select("id")
            .eq("type", "direct_consumer")
            .limit(1)
            .single();

          if (!inst) {
            const { data: newInst } = await supabase
              .from("institutions")
              .insert({
                name: "Direct Consumer Platform",
                slug: "direct-consumer",
                type: "direct_consumer",
              })
              .select("id")
              .single();
            inst = newInst;
          }

          if (inst) {
            await supabase.from("profiles").insert({
              id: authData.user.id,
              institution_id: inst.id,
              full_name: name,
              role: role,
              auth_provider: "email"
            });
          }
          
          // Set role and name cookies
          document.cookie = `mindcampus-role=${role}; path=/; max-age=${60 * 60 * 12}`;
          document.cookie = `mindcampus-name=${name}; path=/; max-age=${60 * 60 * 12}`;
          
          if (role === "counselor") {
            window.location.href = "/counselor";
          } else {
            window.location.href = "/pricing";
          }
          return;
        }
      }
    }

    setError("Authentication is unavailable until Supabase is configured.");
    setLoading(false);
  }

  if (!visible) return null;

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        className={`fixed inset-0 z-[9998] transition-all duration-500 ${animating ? "pointer-events-auto" : "pointer-events-none"}`}
        style={{
          backdropFilter: animating ? "blur(20px) brightness(0.55)" : "blur(0px) brightness(1)",
          WebkitBackdropFilter: animating ? "blur(20px) brightness(0.55)" : "blur(0px) brightness(1)",
          backgroundColor: animating ? "rgba(15,23,42,0.45)" : "rgba(15,23,42,0)",
        }}
        onClick={handleClose}
      />

      {/* ── Modal ── */}
      <div className={`fixed inset-0 z-[9999] overflow-y-auto p-3 sm:p-6 ${animating ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div
          className="flex min-h-full items-center justify-center py-3 transition-all duration-500 will-change-transform sm:py-6"
          style={{
            opacity: animating ? 1 : 0,
            transform: animating ? "translateY(0) scale(1)" : "translateY(32px) scale(0.95)",
          }}
        >
          {/* Card */}
          <div
            className="relative flex w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl sm:max-w-lg sm:rounded-[2rem] lg:max-w-4xl min-h-[500px]"
            style={{
              background: "var(--card-strong)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow)",
            }}
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-50 flex size-9 items-center justify-center rounded-full transition-all hover:bg-black/5 active:scale-95"
              style={{ color: "var(--muted)" }}
              aria-label="Close login modal"
            >
              <X className="size-5" />
            </button>

            {/* ── Role Selection Gate Overlay ── */}
            {pendingProvider && (
              <div className="absolute inset-0 z-[60] flex items-center justify-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-6 sm:p-10 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-full max-w-sm space-y-6 text-center">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                      How would you like to join?
                    </h3>
                    <p className="text-sm" style={{ color: "var(--muted)" }}>
                      Please select your role to continue with {pendingProvider.charAt(0).toUpperCase() + pendingProvider.slice(1)}.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    <button
                      onClick={() => handleOAuth(pendingProvider, "student")}
                      className="group relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-300 hover:shadow-xl active:scale-[0.98]"
                      style={{ background: "var(--card)", borderColor: "var(--border)" }}
                    >
                      <div className="flex size-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 group-hover:scale-110 transition-transform">
                        <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <div className="font-bold" style={{ color: "var(--foreground)" }}>Join as Student</div>
                        <div className="text-xs" style={{ color: "var(--muted)" }}>Access your dashboard</div>
                      </div>
                    </button>

                    <button
                      onClick={() => handleOAuth(pendingProvider, "counselor")}
                      className="group relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-300 hover:shadow-xl active:scale-[0.98]"
                      style={{ background: "var(--card)", borderColor: "var(--border)" }}
                    >
                      <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 group-hover:scale-110 transition-transform">
                        <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <div className="font-bold" style={{ color: "var(--foreground)" }}>Join as Counselor</div>
                        <div className="text-xs" style={{ color: "var(--muted)" }}>Professional tools</div>
                      </div>
                    </button>
                  </div>

                  <button
                    onClick={() => setPendingProvider(null)}
                    className="text-sm font-medium transition-colors"
                    style={{ color: "var(--muted)" }}
                  >
                    Cancel and go back
                  </button>
                </div>
              </div>
            )}

            {/* ── LEFT branding panel ── */}
            <div className="hidden lg:flex flex-col justify-between w-[42%] p-10 relative overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(circle at 20% 20%, rgba(120,199,189,0.45), transparent 55%),
                    radial-gradient(circle at 80% 80%, rgba(155,183,230,0.40), transparent 55%),
                    radial-gradient(circle at 50% 50%, rgba(139,92,246,0.12), transparent 65%),
                    linear-gradient(135deg, #f0f9ff 0%, #e0eaff 100%)
                  `,
                }}
              />
              <div className="absolute top-[8%] left-[15%] w-64 h-64 rounded-full animate-pulse"
                style={{ background: "rgba(120,199,189,0.25)", filter: "blur(60px)" }} />
              <div className="absolute bottom-[8%] right-[10%] w-52 h-52 rounded-full animate-pulse [animation-delay:1.5s]"
                style={{ background: "rgba(155,183,230,0.3)", filter: "blur(50px)" }} />

              <div className="relative z-10">
                <Link href="/" className="inline-flex items-center gap-3 text-xl font-bold tracking-tight"
                  style={{ color: "var(--foreground)" }}>
                  <div className="flex size-10 items-center justify-center rounded-xl shadow-lg"
                    style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))", boxShadow: "0 8px 24px rgba(37,99,235,0.3)" }}>
                    <svg className="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  MindCampus
                </Link>
              </div>

              <div className="relative z-10 max-w-xs mb-4">
                <p className="text-2xl font-semibold leading-snug" style={{ color: "var(--foreground)", fontFamily: "var(--font-display)" }}>
                  "The advanced mental health platform built for modern educational institutions."
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="h-px w-8" style={{ background: "var(--brand)" }} />
                  <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--brand)" }}>Premium Insights</span>
                </div>
              </div>
            </div>

            {/* ── RIGHT form panel ── */}
            <div className="relative flex max-h-[calc(100dvh-3rem)] w-full flex-col justify-start overflow-y-auto p-5 sm:max-h-[calc(100dvh-4.5rem)] sm:p-8 lg:w-[58%] lg:p-10"
              style={{ background: "var(--card-strong)" }}>

              <div className="lg:hidden flex justify-center mb-4 sm:mb-6">
                <Link href="/" className="inline-flex items-center gap-2 text-xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                  <div className="flex size-9 items-center justify-center rounded-xl"
                    style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))" }}>
                    <svg className="size-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  MindCampus
                </Link>
              </div>

              <div className="mb-4 sm:mb-5">
                <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--brand)" }}>
                  MindCampus Access
                </p>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)", fontFamily: "var(--font-display)" }}>
                  {mode === "sign-in" ? "Welcome back" : "Create an account"}
                </h2>
                <p className="text-xs sm:text-sm mt-1" style={{ color: "var(--muted)" }}>
                  {mode === "sign-in"
                    ? "Sign in to access your MindCampus dashboard."
                    : "Join MindCampus and start your wellness journey."}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  title="Continue with Google"
                  disabled={loading}
                  className="flex items-center justify-center h-10 sm:h-12 rounded-xl transition-all hover:shadow-md active:scale-[0.97] disabled:opacity-50"
                  style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                >
                  <svg className="size-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth("twitter")}
                  title="Continue with X"
                  disabled={loading}
                  className="flex items-center justify-center h-10 sm:h-12 rounded-xl transition-all hover:shadow-md active:scale-[0.97] disabled:opacity-50"
                  style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                >
                  <svg className="size-5" fill="currentColor" viewBox="0 0 300 300" style={{ color: "var(--foreground)" }}>
                    <path d="M178.57 127.15L290.27 0h-26.46l-97.03 110.38L89.34 0H0l117.13 166.93L0 300h26.46l102.41-116.59L218.66 300H300L178.57 127.15zm-36.26 41.26l-11.87-16.61L36.13 19.53h40.69l76.17 106.69 11.87 16.61 99.04 138.62h-40.69l-80.9-113.04z"/>
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => handleOAuth("facebook")}
                  title="Continue with Facebook"
                  disabled={loading}
                  className="flex items-center justify-center h-10 sm:h-12 rounded-xl transition-all hover:shadow-md active:scale-[0.97] disabled:opacity-50"
                  style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="#1877F2">
                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
                  </svg>
                </button>
              </div>

              <div className="relative flex items-center mb-3 sm:mb-5">
                <div className="flex-1 border-t" style={{ borderColor: "var(--border)" }} />
                <span className="mx-2 sm:mx-4 text-[10px] uppercase tracking-widest font-semibold px-2 sm:px-3 py-1 rounded-full"
                  style={{ color: "var(--muted)", background: "var(--card)", border: "1px solid var(--border)" }}>
                  or email
                </span>
                <div className="flex-1 border-t" style={{ borderColor: "var(--border)" }} />
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-2 sm:space-y-3">
                {mode === "sign-up" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold ml-1" style={{ color: "var(--foreground)" }}>Full Name</label>
                    <Input name="name" placeholder="John Doe" required
                      className="h-10 sm:h-11 rounded-xl focus-visible:ring-blue-500/40"
                      style={{ background: "var(--card)", borderColor: "var(--border)" }} />
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold ml-1" style={{ color: "var(--foreground)" }}>Email Address</label>
                  <Input name="email" type="email" placeholder="name@example.com" required
                    className="h-10 sm:h-11 rounded-xl focus-visible:ring-blue-500/40"
                    style={{ background: "var(--card)", borderColor: "var(--border)" }} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold ml-1" style={{ color: "var(--foreground)" }}>Password</label>
                  <Input name="password" type="password" placeholder="••••••••" required
                    className="h-10 sm:h-11 rounded-xl focus-visible:ring-blue-500/40"
                    style={{ background: "var(--card)", borderColor: "var(--border)" }} />
                </div>
                {mode === "sign-in" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold ml-1" style={{ color: "var(--foreground)" }}>Account Role</label>
                    <select name="role" defaultValue="student"
                      className="w-full h-10 sm:h-11 rounded-xl px-4 text-sm outline-none transition-all appearance-none focus:ring-2 focus:ring-blue-500/40"
                      style={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        color: "var(--foreground)",
                        backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%2364748b\' stroke-width=\'2\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")',
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 1rem center",
                        backgroundSize: "1em",
                      }}>
                      <option value="student">Student</option>
                      <option value="counselor">Counselor</option>
                    </select>
                  </div>
                )}

                {error && (
                  <p className="text-xs text-center py-2 px-3 rounded-xl"
                    style={{ color: "var(--danger)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                    {error}
                  </p>
                )}

                <Button type="submit" disabled={loading}
                  className="w-full h-10 sm:h-12 rounded-xl text-white font-semibold border-0 transition-all active:scale-[0.98] shadow-lg mt-1"
                  style={{ background: "linear-gradient(135deg, var(--brand), var(--brand-strong))", boxShadow: "0 8px 24px rgba(37,99,235,0.28)" }}>
                  {loading ? "Please wait…" : mode === "sign-in" ? "Sign In" : "Create Account"}
                </Button>
              </form>

              <p className="mt-3 sm:mt-5 text-center text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
                {mode === "sign-in" ? "Don't have an account? " : "Already have an account? "}
                <button type="button" onClick={() => { setMode(mode === "sign-in" ? "sign-up" : "sign-in"); setError(""); }}
                  className="font-semibold transition-colors hover:opacity-80"
                  style={{ color: "var(--brand)" }}>
                  {mode === "sign-in" ? "Create one" : "Sign in"}
                </button>
              </p>

              {mode === "sign-in" && (
                <div className="mt-4 text-center">
                  <Link href="/auth/admin-login"
                    className="inline-flex items-center gap-2 text-xs font-medium transition-all rounded-full px-4 py-1.5 hover:shadow-sm"
                    style={{ color: "var(--muted)", background: "var(--card)", border: "1px solid var(--border)" }}>
                    <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Admin Portal Access →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
