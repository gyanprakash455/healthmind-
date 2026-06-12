"use client";

import { Card } from "@/components/ui/card";
import { BarChart3, TrendingUp, Calendar, Info, Zap } from "lucide-react";
import { StudentParameterChart } from "@/components/dashboard/student-parameter-chart";

export default function CorrelationPage() {
  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-sm">
          <BarChart3 className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Attendance vs Mood Correlation</h1>
          <p className="text-[var(--muted)]">See how your class participation impacts your overall wellbeing.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Mood vs Participation</h2>
              <p className="text-sm text-[var(--muted)]">Weekly analysis of class attendance and self-reported mood.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted)] bg-slate-100 px-3 py-1.5 rounded-full">
              <Calendar className="size-3" /> Last 30 Days
            </div>
          </div>
          <div className="h-[350px]">
            <StudentParameterChart />
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6 border-amber-100 bg-amber-50/20">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Zap className="size-4 text-amber-600" /> Key Insights
            </h3>
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white shadow-sm border border-amber-100/50">
                <p className="text-sm font-semibold text-amber-900">Strong Positive Correlation</p>
                <p className="text-xs text-amber-800/70 mt-1">Your mood score increases by 2.4 points on days you attend all lectures.</p>
              </div>
              <div className="p-4 rounded-2xl bg-white shadow-sm border border-amber-100/50">
                <p className="text-sm font-semibold text-amber-900">Mid-Week Slump</p>
                <p className="text-xs text-amber-800/70 mt-1">Wednesday mornings show the lowest attendance and mood. Consider a break then.</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="size-4 text-emerald-600" /> Attendance Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-2xl bg-slate-50">
                <div className="text-2xl font-bold">92%</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-bold">Attendance</div>
              </div>
              <div className="text-center p-3 rounded-2xl bg-slate-50">
                <div className="text-2xl font-bold">7.8</div>
                <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-bold">Avg Mood</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Info className="size-5 text-indigo-500" />
          Why this matters?
        </h3>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          Consistent class attendance often provides structure and social interaction, which are key pillars of mental health for students. By tracking this correlation, we can identify when a drop in participation might be a signal for needed support or rest.
        </p>
      </Card>
    </div>
  );
}
