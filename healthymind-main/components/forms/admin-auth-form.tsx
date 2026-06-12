"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResult } from "@/lib/auth/actions";

type AuthAction = (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;

type AdminAuthFormProps = {
  action: AuthAction;
};

const initialState: ActionResult = { success: true };

export function AdminAuthForm({ action }: AdminAuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const errorMessage = state && "error" in state ? state.error : null;

  return (
    <div className="surface mx-auto w-full max-w-md rounded-[32px] border border-white/20 p-8 shadow-[var(--shadow-soft)]">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold text-white">Admin Portal</h1>
        <p className="text-sm leading-7 text-slate-400">
          Sign in with your administrator credentials to manage the institution.
        </p>
      </div>

      <form action={formAction} className="mt-8 space-y-4">
        {/* Force admin role */}
        <input type="hidden" name="role" value="admin" />
        <Input
          name="email"
          type="email"
          defaultValue="admin@0111gmai.com"
          placeholder="Admin email address"
          required
          className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500/50 h-12 rounded-xl"
        />
        <Input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500/50 h-12 rounded-xl"
        />

        {errorMessage && (
          <div className="rounded-xl border border-red-500/30 bg-red-900/20 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <Button
          disabled={isPending}
          className="mt-6 w-full h-12 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold border-0 shadow-lg shadow-violet-900/50"
        >
          {isPending ? "Signing in…" : "Sign in to Admin Portal"}
        </Button>
      </form>
    </div>
  );
}
