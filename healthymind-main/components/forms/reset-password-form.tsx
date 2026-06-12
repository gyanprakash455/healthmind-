"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction, type ActionResult } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: ActionResult = { success: true };

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initialState);
  const error = "error" in state ? state.error : null;

  return (
    <form action={action} className="space-y-4">
      <Input name="password" type="password" minLength={8} required placeholder="New password" />
      <Input name="confirmPassword" type="password" minLength={8} required placeholder="Confirm new password" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {"success" in state && state.success && (
        <p className="text-sm text-emerald-600">
          Password updated. <Link className="underline underline-offset-4" href="/auth/sign-in">Sign in</Link>
        </p>
      )}
      <Button disabled={pending} className="w-full">{pending ? "Updating..." : "Update password"}</Button>
    </form>
  );
}
