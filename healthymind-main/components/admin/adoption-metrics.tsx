"use client";

import { Card } from "@/components/ui/card";
import { TrendingUp, Users, UserCheck, Zap } from "lucide-react";

export function AdoptionMetrics() {
  const metrics = [
    { label: "Onboarded", value: "8,920", sub: "71% of total", icon: Users, color: "text-blue-600" },
    { label: "Active Daily", value: "3,420", sub: "38% DAU/MAU", icon: Zap, color: "text-amber-600" },
    { label: "Retention", value: "94.2%", sub: "Last 30 days", icon: UserCheck, color: "text-emerald-600" },
    { label: "Growth", value: "+3.5%", sub: "Weekly increase", icon: TrendingUp, color: "text-indigo-600" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {metrics.map((m) => (
        <Card key={m.label} className="p-4 flex items-center gap-4 border-slate-100">
           <div className={`p-2 rounded-xl bg-slate-50 ${m.color}`}>
              <m.icon className="size-5" />
           </div>
           <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">{m.label}</p>
              <div className="flex items-baseline gap-2">
                 <span className="text-xl font-bold">{m.value}</span>
                 <span className="text-[10px] text-slate-400">{m.sub}</span>
              </div>
           </div>
        </Card>
      ))}
    </div>
  );
}
