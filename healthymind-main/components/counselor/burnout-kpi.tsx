"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, TrendingUp, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";

interface KPI {
  sessions_this_week: number;
  active_cases: number;
  avg_resolution_days: number;
  intervention_success_rate: number;
  caseload_pct: number;
  follow_ups_due: number;
}

export function BurnoutKPI() {
  const [kpi, setKpi] = useState<KPI | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/counselor/kpi")
      .then(r => r.json())
      .then(d => { if (d.ok) setKpi(d.kpi); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const MAX_SAFE_LOAD = 30;
  const activeCases = kpi?.active_cases ?? 34;
  const isOverloaded = activeCases > MAX_SAFE_LOAD;

  if (loading) {
    return (
      <Card className="p-4 sm:p-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-100 rounded mb-3" />
        <div className="h-10 w-20 bg-slate-100 rounded" />
      </Card>
    );
  }

  return (
    <Card className={`p-4 sm:p-6 flex items-start gap-4 relative overflow-hidden ${isOverloaded ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50'}`}>
      {isOverloaded && <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-full pointer-events-none" />}
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${isOverloaded ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
        {isOverloaded ? <AlertTriangle className="size-5" /> : <TrendingUp className="size-5" />}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-slate-900">Caseload Burnout KPI</h3>
        <div className="flex items-baseline gap-2 mt-1">
          <span className={`text-2xl font-bold tracking-tight ${isOverloaded ? 'text-amber-700' : 'text-emerald-700'}`}>{activeCases}</span>
          <span className="text-sm text-slate-500">/ {MAX_SAFE_LOAD} recommended max</span>
        </div>
        {isOverloaded && (
          <p className="text-xs font-medium text-amber-800 mt-2 bg-amber-200/50 inline-block px-2 py-0.5 rounded-full">
            Warning: Exceeding safe caseload. Consider escalating.
          </p>
        )}
        {kpi && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded-xl bg-white/60">
              <p className="text-lg font-bold">{kpi.sessions_this_week}</p>
              <p className="text-[10px] text-slate-500 font-medium">Sessions/wk</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-white/60">
              <p className="text-lg font-bold">{kpi.intervention_success_rate}%</p>
              <p className="text-[10px] text-slate-500 font-medium">Success Rate</p>
            </div>
            <div className="text-center p-2 rounded-xl bg-white/60">
              <p className="text-lg font-bold">{kpi.follow_ups_due}</p>
              <p className="text-[10px] text-slate-500 font-medium">Follow-ups Due</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
