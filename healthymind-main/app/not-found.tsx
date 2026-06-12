import Link from "next/link";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-rose-600 mb-6">
        <AlertCircle className="size-8" />
      </div>
      <h1 className="text-6xl font-bold tracking-tight text-[var(--foreground)]">404</h1>
      <p className="mt-4 text-xl font-semibold text-[var(--foreground)]">Page not found</p>
      <p className="mt-2 text-sm text-[var(--muted)] max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-90 transition-opacity"
      >
        <Home className="size-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
