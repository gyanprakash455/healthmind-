import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-semibold">You are offline</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Connection was lost. You can continue once internet access returns.
      </p>
      <Link href="/dashboard" className="mt-6 rounded-xl border border-[var(--border)] px-4 py-2 text-sm">
        Try dashboard again
      </Link>
    </div>
  );
}
