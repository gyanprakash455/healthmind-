"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { 
  Stethoscope, 
  Megaphone, 
  FileText, 
  Sparkles, 
  ArrowUpCircle,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { DailyCheckinModal } from "@/components/dashboard/daily-checkin-modal"; // just to check if we can reuse

export function AdminActionTriggers() {
  const { success, error } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (actionId: string, successMessage: string) => {
    setLoading(actionId);
    try {
      const apiAction = actionId === "intervention" ? "trigger-intervention" : 
                        actionId === "report" ? "generate-report" : "apply-ai-insight";

      const res = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: apiAction }),
      });
      const data = await res.json();

      if (data.ok) {
        success(successMessage);
      } else {
        error(data.error || "Action failed");
      }
    } catch (e) {
      error("Network error. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card className="p-4 sm:p-6 bg-white/70 border-[var(--border)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Action Triggers</h3>
          <p className="text-sm text-[var(--muted)]">Execute critical system actions</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Button 
          variant="outline" 
          className="h-auto flex-col items-center justify-center p-4 gap-2 whitespace-normal text-center hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
          onClick={() => handleAction("intervention", "Intervention protocol triggered successfully.")}
          disabled={loading !== null}
        >
          {loading === "intervention" ? <Loader2 className="size-5 animate-spin" /> : <Stethoscope className="size-5 text-rose-500" />}
          <span className="font-semibold">Trigger Intervention</span>
        </Button>

        <Button 
          variant="outline" 
          className="h-auto flex-col items-center justify-center p-4 gap-2 whitespace-normal text-center hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200"
          asChild
        >
          <Link href="/admin/announcements">
            <Megaphone className="size-5 text-amber-500" />
            <span className="font-semibold">Broadcast Alert</span>
          </Link>
        </Button>

        <Button 
          variant="outline" 
          className="h-auto flex-col items-center justify-center p-4 gap-2 whitespace-normal text-center hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
          onClick={() => handleAction("report", "Report generation started. You will receive an email.")}
          disabled={loading !== null}
        >
          {loading === "report" ? <Loader2 className="size-5 animate-spin" /> : <FileText className="size-5 text-blue-500" />}
          <span className="font-semibold">Generate Report</span>
        </Button>

        <Button 
          variant="outline" 
          className="h-auto flex-col items-center justify-center p-4 gap-2 whitespace-normal text-center hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200"
          onClick={() => handleAction("ai", "AI Insight applied to automation rules.")}
          disabled={loading !== null}
        >
          {loading === "ai" ? <Loader2 className="size-5 animate-spin" /> : <Sparkles className="size-5 text-emerald-500" />}
          <span className="font-semibold">Apply AI Insight</span>
        </Button>

        <Button 
          variant="outline" 
          className="h-auto flex-col items-center justify-center p-4 gap-2 whitespace-normal text-center bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-700"
          asChild
        >
          <Link href="/admin/billing">
            <ArrowUpCircle className="size-5" />
            <span className="font-semibold">Upgrade Plan</span>
          </Link>
        </Button>
      </div>
    </Card>
  );
}
