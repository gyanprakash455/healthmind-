"use client";

import { Card } from "@/components/ui/card";
import { Filter } from "lucide-react";

export function RetentionFunnel() {
  const steps = [
    { label: "Total Population", value: "24,500", percent: 100 },
    { label: "Active Users (Monthly)", value: "18,200", percent: 74 },
    { label: "Engaged in CBT/Journal", value: "8,400", percent: 34 },
    { label: "Seeking Counselor Chat", value: "1,200", percent: 4.8 },
  ];

  return (
    <Card className="p-6 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <Filter className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">Usage & Retention Funnel</h3>
      </div>
      <div className="space-y-4 flex-1">
        {steps.map((step, i) => (
          <div key={i} className="relative">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-slate-700">{step.label}</span>
              <span className="font-bold text-slate-900">{step.value}</span>
            </div>
            <div className="w-full bg-slate-100 h-6 rounded-md overflow-hidden relative">
              <div 
                className="bg-indigo-500/20 h-full absolute left-0 top-0 border-r-2 border-indigo-500 transition-all duration-1000"
                style={{ width: `${step.percent}%` }}
              />
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-900 z-10">
                {step.percent}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
