import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";
import { signInAction, signUpAction } from "@/lib/auth/actions";

type PageProps = {
  searchParams: Promise<{ mode?: string }>;
};

export default async function SignInPage(props: PageProps) {
  const searchParams = await props.searchParams;
  const isSignUp = searchParams?.mode === "signup";

  return (
    <div className="relative flex min-h-[100dvh] overflow-x-hidden bg-[var(--background)]">
      {/* Ambient background for mobile */}
      <div className="absolute inset-0 z-0 lg:hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[100px]" />
      </div>

      {/* Left side: branding/visuals (desktop only) */}
      <div className="relative z-10 hidden min-h-[100dvh] w-[45%] flex-col justify-between overflow-hidden bg-slate-950 p-12 shadow-2xl shadow-black/50 lg:flex">
        <div className="absolute inset-0">
          {/* Abstract background gradients */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-black opacity-100" />
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=2000&auto=format&fit=crop')] mix-blend-overlay opacity-20 bg-cover bg-center" />
          
          {/* Animated glowing orbs */}
          <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full bg-blue-600/20 blur-[120px] mix-blend-screen animate-pulse duration-10000" />
          <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] rounded-full bg-fuchsia-600/20 blur-[120px] mix-blend-screen animate-pulse duration-[12000ms] delay-1000" />
          
          {/* Glass pattern overlay */}
          <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay"></div>
        </div>

        <div className="relative z-10 text-white/90">
          <Link href="/" className="inline-flex items-center gap-3 text-2xl font-bold tracking-tighter text-white hover:opacity-90 transition-opacity">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 border border-white/10">
              <svg className="size-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            MindCampus
          </Link>
        </div>

        <div className="relative z-10 max-w-md text-white mb-10">
          <blockquote className="space-y-6">
            <p className="text-3xl font-medium leading-snug tracking-tight text-white/95">
              "The most advanced mental health and mood analytics platform designed exclusively for modern educational institutions."
            </p>
            <div className="flex items-center gap-4">
              <div className="h-px w-10 bg-white/30"></div>
              <footer className="text-white/60 text-base font-medium tracking-wide uppercase">
                Premium Data Insights
              </footer>
            </div>
          </blockquote>
        </div>
      </div>

      {/* Right side: the auth form */}
      <div className="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-8 sm:p-10 lg:w-[55%] lg:p-16">
        <div className="mx-auto flex w-full max-w-[440px] flex-col justify-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out sm:space-y-8">
          <div className="flex flex-col space-y-3 text-center lg:text-left">
            <div className="lg:hidden flex justify-center mb-6">
              <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold tracking-tighter text-[var(--foreground)]">
                <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
                   <svg className="size-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                MindCampus
              </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {isSignUp ? "Create an account" : "Welcome back"}
            </h1>
            <p className="text-[var(--muted)] text-base">
              {isSignUp
                ? "Enter your details to create your account and get started."
                : "Enter your credentials to access your dashboard."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/50 bg-white/70 p-5 shadow-2xl shadow-slate-200/40 backdrop-blur-2xl dark:border-slate-800/50 dark:bg-slate-900/70 dark:shadow-black/40 sm:rounded-[2rem] sm:p-8 lg:p-10">
            {isSignUp ? (
              <AuthForm action={signUpAction} mode="sign-up" />
            ) : (
              <AuthForm action={signInAction} mode="sign-in" />
            )}
          </div>

          <p className="px-2 text-center text-sm font-medium text-[var(--muted)] sm:px-8">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <Link
              href={isSignUp ? "/auth/sign-in" : "/auth/sign-in?mode=signup"}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors underline decoration-blue-500/30 underline-offset-4"
            >
              {isSignUp ? "Sign in instead" : "Create one now"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
