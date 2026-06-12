"use client";

import { CalendarClock, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SmartSchedule() {
  const [scheduled, setScheduled] = useState(false);

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
          <CalendarClock className="size-4" />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900">Next Available Slot</p>
          <p className="text-xs text-slate-500">Suggested: Tomorrow at 2:00 PM</p>
        </div>
      </div>
      <Button 
        size="sm" 
        variant={scheduled ? "outline" : "default"} 
        className={scheduled ? "text-emerald-600 border-emerald-200" : ""}
        onClick={() => setScheduled(true)}
        disabled={scheduled}
      >
        {scheduled ? <><CheckCircle2 className="size-3.5 mr-1" /> Booked</> : "1-Click Book"}
      </Button>
    </div>
  );
}
