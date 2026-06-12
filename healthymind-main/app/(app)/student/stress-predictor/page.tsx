"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, TrendingUp, AlertTriangle, Info, CheckCircle2, Sparkles } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { StressGauge } from "@/components/dashboard/stress-gauge";
import { FeatureGate } from "@/components/subscription/FeatureGate";

export default function AcademicStressPredictorPage() {
  const factors = [
    { name: "Exam Load", impact: "High", value: 85, color: "bg-rose-500" },
    { name: "Project Deadlines", impact: "Medium", value: 45, color: "bg-amber-500" },
    { name: "Social Commitments", impact: "Low", value: 20, color: "bg-emerald-500" },
    { name: "Sleep Quality", impact: "High", value: 30, color: "bg-rose-500" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 shadow-sm">
          <Brain className="size-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Academic Stress Predictor</h1>
          <p className="text-[var(--muted)]">AI-powered insights to help you manage your semester load.</p>
        </div>
      </div>

      <FeatureGate featureName="Predictive Stress AI">
        <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1 flex flex-col items-center justify-center text-center bg-[linear-gradient(135deg,rgba(79,70,229,0.05),rgba(79,70,229,0.02))]">
          <h2 className="text-lg font-semibold mb-6">Predicted Stress Level</h2>
          <div className="relative size-48">
            <StressGauge stress={72} />
          </div>
          <div className="mt-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-sm font-medium text-rose-700 border border-rose-200">
              <AlertTriangle className="size-3.5" /> High Risk Period
            </span>
            <p className="mt-3 text-sm text-[var(--muted)] max-w-[200px]">
              Predicted to peak in <strong>4 days</strong> due to overlapping deadlines.
            </p>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard 
              label="Burnout Probability" 
              value="34%" 
              detail="Based on current sleep and study patterns."
              icon={<TrendingUp className="size-4 text-amber-500" />}
            />
            <MetricCard 
              label="Semester Resilience" 
              value="Good" 
              detail="You've maintained consistent habits so far."
              icon={<CheckCircle2 className="size-4 text-emerald-500" />}
            />
          </div>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Info className="size-5 text-indigo-500" />
              Impact Factors
            </h3>
            <div className="space-y-4">
              {factors.map((f) => (
                <div key={f.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--foreground)]">{f.name}</span>
                    <span className="text-[var(--muted)]">Impact: {f.impact}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${f.color}`} style={{ width: `${f.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <Button className="mt-6 w-full gap-2 rounded-2xl">
              Sync LMS Data for Accuracy
            </Button>
          </Card>
        </div>
      </div>

      <Card className="p-6 border-indigo-200 bg-indigo-50/30 mt-6">
        <h3 className="font-semibold text-indigo-900 mb-2">AI Recommendation</h3>
        <p className="text-sm text-indigo-800/80 leading-relaxed">
          Your stress levels are predicted to rise significantly next Tuesday. We suggest rescheduling non-essential social commitments and starting your "Psychology 101" project 2 days earlier to flatten the curve.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="outline" size="sm" className="rounded-xl bg-white">View Calendar</Button>
          <Button variant="outline" size="sm" className="rounded-xl bg-white">Adjust Planner</Button>
          <Button size="sm" className="rounded-xl gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
            <Sparkles className="size-4" /> Suggest Interventions
          </Button>
        </div>
      </Card>
      </FeatureGate>
    </div>
  );
}
