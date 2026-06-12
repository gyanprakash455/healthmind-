"use client";

import { useActionState } from "react";
import Link from "next/link";
import { forgotPasswordAction, type ActionResult, resendVerificationAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: ActionResult = { success: true };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initialState);
  const [resendState, resendAction, resendPending] = useActionState(resendVerificationAction, initialState);
  const error = "error" in state ? state.error : null;
  const resendError = "error" in resendState ? resendState.error : null;

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-4">
        <Input name="email" type="email" required placeholder="name@university.edu" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        {"success" in state && state.success && <p className="text-sm text-emerald-600">Recovery link sent. Check your inbox.</p>}
        <Button disabled={pending} className="w-full">{pending ? "Sending..." : "Send recovery link"}</Button>
      </form>

      <form action={resendAction} className="space-y-3">
        <Input name="email" type="email" required placeholder="Resend verification to email" />
        {resendError && <p className="text-sm text-red-600">{resendError}</p>}
        {"success" in resendState && resendState.success && <p className="text-sm text-emerald-600">Verification email sent.</p>}
        <Button disabled={resendPending} variant="outline" className="w-full">
          {resendPending ? "Sending..." : "Resend email verification"}
        </Button>
      </form>

      <p className="text-center text-sm text-[var(--muted)]">
        <Link href="/auth/sign-in" className="underline underline-offset-4">Back to sign in</Link>
      </p>
    </div>
  );
}
