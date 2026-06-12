"use client";

import { Card } from "@/components/ui/card";
import { Clock, CheckCircle2, AlertTriangle } from "lucide-react";

export function SlaMonitor() {
  const metrics = [
    { label: "Avg Triage Time", value: "12m", target: "< 15m", status: "good" },
    { label: "Crisis Response", value: "2.4m", target: "< 5m", status: "good" },
    { label: "Routine Follow-up", value: "28h", target: "< 24h", status: "warning" },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">SLA & Response Times</h3>
      </div>
      <div className="space-y-4">
        {metrics.map((metric, i) => (
          <div key={i} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700">{metric.label}</p>
              <p className="text-xs text-slate-500">Target: {metric.target}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-lg font-bold ${metric.status === 'good' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {metric.value}
              </span>
              {metric.status === 'good' ? (
                <CheckCircle2 className="size-4 text-emerald-500" />
              ) : (
                <AlertTriangle className="size-4 text-amber-500" />
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
