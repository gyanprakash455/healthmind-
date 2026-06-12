"use client";

import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";

export function UsageFunnel() {
  const data = [
    { label: "Account Created", value: "100%", count: "24.5k" },
    { label: "Completed Profile", value: "88%", count: "21.5k" },
    { label: "First Assessment", value: "72%", count: "17.6k" },
    { label: "First Journal Entry", value: "45%", count: "11.0k" },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Users className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">Onboarding Funnel</h3>
      </div>
      <div className="flex flex-col gap-2">
        {data.map((step, i) => (
          <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-500">
                {i + 1}
              </span>
              <span className="text-sm font-medium text-slate-700">{step.label}</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900">{step.value}</p>
              <p className="text-xs text-slate-500">{step.count}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
