import Link from "next/link";
import { ShieldX, ArrowLeft } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 mb-6">
        <ShieldX className="size-8" />
      </div>
      <h1 className="text-4xl font-bold tracking-tight text-[var(--foreground)]">Access Denied</h1>
      <p className="mt-3 text-sm text-[var(--muted)] max-w-sm">
        You don't have permission to view this page. Please contact your administrator if you believe this is an error.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-6 py-3 text-sm font-semibold text-[var(--foreground)] shadow-sm hover:bg-slate-50 transition-colors"
      >
        <ArrowLeft className="size-4" />
        Return to Dashboard
      </Link>
    </div>
  );
}
