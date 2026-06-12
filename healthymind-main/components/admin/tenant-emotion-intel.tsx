"use client";

import { Card } from "@/components/ui/card";
import { Brain, TrendingDown, Users, Flame, Activity } from "lucide-react";

interface Props {
  avgScore?: number;
  stressPrevalence?: number;
  burnoutIncidence?: number;
  participationRate?: number;
  weeklyDelta?: number;
}

export function TenantEmotionIntel({
  avgScore = 64,
  stressPrevalence = 38,
  burnoutIncidence = 7,
  participationRate = 72,
  weeklyDelta = -3,
}: Props) {
  const metrics = [
    { label: "Avg Wellness Score", value: avgScore, icon: Brain, color: avgScore >= 60 ? "text-emerald-600" : "text-amber-600", bg: avgScore >= 60 ? "bg-emerald-50" : "bg-amber-50" },
    { label: "High Stress (%)", value: `${stressPrevalence}%`, icon: Activity, color: stressPrevalence > 40 ? "text-rose-600" : "text-blue-600", bg: stressPrevalence > 40 ? "bg-rose-50" : "bg-blue-50" },
    { label: "Burnout Risk (%)", value: `${burnoutIncidence}%`, icon: Flame, color: burnoutIncidence > 10 ? "text-red-600" : "text-amber-600", bg: burnoutIncidence > 10 ? "bg-red-50" : "bg-amber-50" },
    { label: "Participation", value: `${participationRate}%`, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
          <Brain className="size-4" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-[var(--foreground)]">Emotional Intelligence Overview</h3>
          <p className="text-xs text-[var(--muted)]">Aggregated tenant metrics — no per-student exposure</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(m => {
          const Icon = m.icon;
          return (
            <div key={m.label} className={`rounded-2xl ${m.bg} p-4`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`size-4 ${m.color}`} />
                <p className="text-xs font-medium text-slate-600">{m.label}</p>
              </div>
              <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            </div>
          );
        })}
      </div>

      {weeklyDelta !== 0 && (
        <div className={`mt-4 flex items-center gap-2 text-sm font-medium ${weeklyDelta < 0 ? "text-rose-600" : "text-emerald-600"}`}>
          <TrendingDown className={`size-4 ${weeklyDelta >= 0 ? "rotate-180" : ""}`} />
          {weeklyDelta > 0 ? "+" : ""}{weeklyDelta} pts vs last week
        </div>
      )}
    </Card>
  );
}
