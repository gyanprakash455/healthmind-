"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Briefcase, FileSearch, GraduationCap, Play, TrendingUp, CheckCircle2, Star, ArrowRight, Zap } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Badge } from "@/components/ui/badge";

export default function PlacementScorePage() {
  const skills = [
    { name: "Technical Proficiency", score: 88, color: "bg-blue-500" },
    { name: "Soft Skills", score: 72, color: "bg-emerald-500" },
    { name: "Aptitude", score: 65, color: "bg-amber-500" },
    { name: "Resume Impact", score: 91, color: "bg-violet-500" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 shadow-sm">
            <BarChart3 className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Placement Readiness Score</h1>
            <p className="text-[var(--muted)]">Measure your industry readiness and identify areas to improve.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2 border-blue-200 text-blue-700 bg-blue-50/50 hover:bg-blue-50">
            <FileSearch className="size-4" /> Analyze Resume
          </Button>
          <Button className="rounded-full gap-2 shadow-lg">
            <Play className="size-4" /> Start Mock Test
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-8 lg:col-span-1 flex flex-col items-center justify-center text-center bg-slate-900 text-white border-none shadow-[0_20px_50px_rgba(15,23,42,0.3)]">
          <h2 className="text-lg font-medium text-slate-400 mb-2">Overall Readiness</h2>
          <div className="relative flex items-center justify-center">
            <svg className="size-48 transform -rotate-90">
              <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
              <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={552.92} strokeDashoffset={552.92 * (1 - 0.78)} className="text-blue-500" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-bold">78</span>
              <span className="text-xs uppercase tracking-widest text-slate-500 font-bold mt-1">Excellent</span>
            </div>
          </div>
          <p className="mt-8 text-sm text-slate-400 leading-relaxed">
            You are in the <strong>Top 15%</strong> of applicants in your cohort.
          </p>
          <div className="mt-6 w-full p-4 bg-slate-800 rounded-2xl border border-slate-700">
             <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase">ATS Impact Score</span>
                <Badge className="bg-blue-500/20 text-blue-400 border-none">MOCK ACTIVE</Badge>
             </div>
             <div className="text-2xl font-black text-blue-400">92/100</div>
             <p className="text-[10px] text-slate-500 mt-1">Keywords: "React", "TypeScript", "Node.js" matched.</p>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
             <MetricCard label="Mock Interviews" value="4 Completed" detail="Average rating: 8.2/10" icon={<Star className="size-4 text-amber-500" />} />
             <MetricCard label="Job Match Rate" value="92%" detail="Based on your profile skills." icon={<Briefcase className="size-4 text-blue-500" />} />
          </div>

          <Card className="p-6 border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Skill Gap Analysis</h3>
              <Badge variant="outline" className="text-[10px] uppercase font-bold border-rose-200 text-rose-600">3 Priority Gaps</Badge>
            </div>
            <div className="grid gap-4">
              {[
                { name: "System Design", gap: 45, color: "bg-rose-500" },
                { name: "Data Structures", gap: 15, color: "bg-blue-500" },
                { name: "Cloud Architecture", gap: 30, color: "bg-amber-500" },
              ].map(skill => (
                <div key={skill.name} className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="text-[10px] font-bold text-slate-400">-{skill.gap}% to Mastery</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${skill.color}`} style={{ width: `${100 - skill.gap}%` }} />
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 rounded-lg text-[10px] uppercase font-bold text-indigo-600">Learn</Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 border-blue-100 bg-blue-50/20 lg:col-span-2">
           <div className="flex items-center gap-3 mb-4">
              <Zap className="size-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Recommended Next Steps</h3>
           </div>
           <div className="space-y-3">
             {[
               "Complete 'System Design' module to boost technical score.",
               "Update projects section in resume with recent internship.",
               "Practice 2 more mock interviews for better soft skills."
             ].map((step, i) => (
               <div key={i} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-blue-100/50">
                  <CheckCircle2 className="size-4 text-blue-500 mt-0.5 shrink-0" />
                  <span className="text-sm text-blue-800">{step}</span>
               </div>
             ))}
           </div>
        </Card>

        <Card className="p-6 border-slate-100 flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-2">
             <GraduationCap className="size-5 text-indigo-600" />
             <h3 className="font-semibold">Placement Hub</h3>
          </div>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            Access exclusive workshops and alumni networking events tailored to your profile.
          </p>
          <Button variant="ghost" className="mt-4 p-0 h-auto justify-start text-blue-600 hover:text-blue-700 hover:bg-transparent gap-2">
            Visit Hub <ArrowRight className="size-4" />
          </Button>
        </Card>
      </div>
    </div>
  );
}
