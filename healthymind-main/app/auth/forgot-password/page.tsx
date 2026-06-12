import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Recover your account</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Send a reset link and manage verification delivery.</p>
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-white/80 p-5 shadow-sm">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
