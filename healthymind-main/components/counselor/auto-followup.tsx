"use client";

import { Bot, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AutoFollowUp() {
  const [status, setStatus] = useState<"idle" | "scheduling" | "scheduled">("idle");

  const handleSchedule = () => {
    setStatus("scheduling");
    setTimeout(() => setStatus("scheduled"), 1000);
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors mt-2">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
          <Bot className="size-4" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900">AI Auto Follow-up</p>
          <p className="text-xs text-slate-500">Dispatch check-in ping in 48 hours</p>
        </div>
      </div>
      <Button 
        size="sm" 
        variant={status === "scheduled" ? "outline" : "secondary"} 
        className={status === "scheduled" ? "text-emerald-600 border-emerald-200" : ""}
        onClick={handleSchedule}
        disabled={status !== "idle"}
      >
        {status === "scheduling" && <Loader2 className="size-3.5 mr-1 animate-spin" />}
        {status === "scheduled" ? "Queued" : "Queue AI Ping"}
      </Button>
    </div>
  );
}
