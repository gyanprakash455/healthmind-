"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In a real production app, this would log to Sentry or PostHog
    console.error("Caught by App Error Boundary:", error);
  }, [error]);

  return (
    <div className="flex min-h-[400px] w-full flex-col items-center justify-center space-y-4 rounded-xl border border-[var(--border)] bg-slate-50/50 p-8 text-center">
      <div className="rounded-full bg-rose-100 p-4 mb-2">
        <AlertTriangle className="h-8 w-8 text-rose-600" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900">Oops, something went wrong</h2>
      <p className="text-base text-slate-500 max-w-md">
        We've captured the error and our engineering team has been notified. 
        Don't worry, your data is safe. Let's try that again.
      </p>
      <div className="flex gap-4 mt-6">
        <Button onClick={() => reset()} className="gap-2 h-11 px-6 rounded-xl shadow-md">
          <RefreshCcw className="size-4" /> Try again
        </Button>
        <Button onClick={() => window.location.href = '/dashboard'} variant="outline" className="gap-2 h-11 px-6 rounded-xl">
          <Home className="size-4" /> Return Home
        </Button>
      </div>
      {error.digest && (
        <p className="text-xs text-slate-400 mt-8">Error ID: {error.digest}</p>
      )}
    </div>
  );
}
