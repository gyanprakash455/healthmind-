import { ResetPasswordForm } from "@/components/forms/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Set a new password</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Choose a strong password to secure your account.</p>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white/80 p-5 shadow-sm">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
