"use client";

import { useActionState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateAdminCredentialsAction, type ActionResult } from "@/lib/auth/actions";

const initialState: ActionResult = { success: true };

export default function AdminSettingsPage() {
  const [state, formAction, isPending] = useActionState(updateAdminCredentialsAction, initialState);
  const errorMessage = state && "error" in state ? state.error : null;

  return (
    <div className="grid gap-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-semibold text-[var(--foreground)]">Admin Settings</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Update your administrative credentials. Changes will take effect immediately.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Security Credentials</h2>
        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-[var(--foreground)]">
              New Email Address
            </label>
            <Input name="email" type="email" placeholder="admin@university.edu" />
            <p className="text-xs text-[var(--muted)] mt-1">
              Leave blank if you do not wish to change your email.
            </p>
          </div>

          <div className="pt-2">
            <label className="block text-sm font-medium mb-1 text-[var(--foreground)]">
              New Password
            </label>
            <Input name="password" type="password" placeholder="••••••••" />
            <p className="text-xs text-[var(--muted)] mt-1">
              Leave blank if you do not wish to change your password.
            </p>
          </div>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          <Button disabled={isPending} className="mt-6">
            {isPending ? "Updating…" : "Update Credentials"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
