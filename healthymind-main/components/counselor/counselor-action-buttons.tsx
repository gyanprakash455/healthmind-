"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { 
  ShieldAlert, 
  Calendar, 
  FileText, 
  CheckSquare, 
  AlertTriangle,
  Loader2
} from "lucide-react";

export function CounselorActionButtons({ studentId }: { studentId: string }) {
  const { success, error } = useToast();
  const [loading, setLoading] = useState<string | null>(null);
  const [isCritical, setIsCritical] = useState(false);

  const handleAction = async (actionId: string, successMessage: string) => {
    setLoading(actionId);
    try {
      const apiAction = actionId === "critical" ? (isCritical ? "unmark-critical" : "mark-critical") : 
                        actionId === "schedule" ? "schedule-followup" : 
                        actionId === "summary" ? "generate-summary" : 
                        actionId === "escalate" ? "escalate" : "close-case";

      const res = await fetch("/api/counselor/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: apiAction, studentId }),
      });
      const data = await res.json();
      
      if (data.ok) {
        success(successMessage);
        if (actionId === 'critical') setIsCritical(!isCritical);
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
    <div className="flex flex-wrap gap-2">
      <Button 
        variant="outline" 
        className={`rounded-full gap-2 border-rose-200 ${isCritical ? 'bg-rose-600 text-white hover:bg-rose-700' : 'text-rose-600 hover:text-rose-700 hover:bg-rose-50'}`}
        onClick={() => handleAction("critical", isCritical ? "Risk status normalized." : "Student marked as Critical risk.")}
        disabled={loading !== null}
      >
        {loading === "critical" ? <Loader2 className="size-4 animate-spin" /> : <AlertTriangle className="size-4" />}
        {isCritical ? "Remove Critical Flag" : "Mark Critical"}
      </Button>
      
      <Button 
        variant="secondary" 
        className="rounded-full gap-2"
        onClick={() => handleAction("schedule", "Follow-up scheduled in calendar.")}
        disabled={loading !== null}
      >
        {loading === "schedule" ? <Loader2 className="size-4 animate-spin" /> : <Calendar className="size-4" />}
        Schedule Follow-up
      </Button>

      <Button 
        variant="secondary" 
        className="rounded-full gap-2"
        onClick={() => handleAction("summary", "AI Summary generated and added to notes.")}
        disabled={loading !== null}
      >
        {loading === "summary" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
        Generate Summary
      </Button>
      
      <Button 
        variant="outline" 
        className="rounded-full gap-2 text-rose-600 border-rose-200 hover:bg-rose-50"
        onClick={() => handleAction("escalate", "Case escalated to senior staff.")}
        disabled={loading !== null}
      >
        {loading === "escalate" ? <Loader2 className="size-4 animate-spin" /> : <ShieldAlert className="size-4" />}
        Escalate Case
      </Button>

      <Button 
        variant="default" 
        className="rounded-full gap-2 bg-[var(--brand-strong)]"
        onClick={() => handleAction("close", "Case successfully closed.")}
        disabled={loading !== null}
      >
        {loading === "close" ? <Loader2 className="size-4 animate-spin" /> : <CheckSquare className="size-4" />}
        Close Case
      </Button>
    </div>
  );
}
