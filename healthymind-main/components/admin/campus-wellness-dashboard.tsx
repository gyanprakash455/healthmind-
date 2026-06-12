"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  MapPin, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  ChevronRight,
  GraduationCap
} from "lucide-react";

export function CampusWellnessDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/emotion/campus-stats?range=30d")
      .then(r => r.json())
      .then(d => { if (d.ok) setData(d); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-96 rounded-3xl bg-slate-100 animate-pulse" />;
  if (!data) return null;

  const { wellnessIndex, deptHeatmap, residenceComp, examStats } = data;

  return (
    <div className="space-y-6">
      {/* Feature 24: Campus Wellness Index */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5 bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none">
          <p className="text-xs font-medium text-white/70 uppercase tracking-wider">Campus Wellness Index</p>
          <h2 className="text-4xl font-bold mt-1">{wellnessIndex.overallScore}</h2>
          <div className="flex items-center gap-2 mt-3">
            <Badge className="bg-white/20 text-white border-none">{wellnessIndex.rating}</Badge>
            <span className="text-xs text-white/60">
              {wellnessIndex.trend > 0 ? "+" : ""}{wellnessIndex.trend}% vs last month
            </span>
          </div>
        </Card>

        <Card className="p-5 bg-white border shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600"><Activity className="size-4" /></div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Participation</p>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{wellnessIndex.participationRate}%</h3>
          <p className="text-[10px] text-slate-400 mt-1">Active student check-ins</p>
        </Card>

        <Card className="p-5 bg-white border shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600"><AlertTriangle className="size-4" /></div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Burnout Risk</p>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{wellnessIndex.burnoutRisk}%</h3>
          <p className="text-[10px] text-slate-400 mt-1">Students at high risk</p>
        </Card>

        <Card className="p-5 bg-white border shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600"><TrendingUp className="size-4" /></div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Stress Index</p>
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{wellnessIndex.stressIndex}</h3>
          <p className="text-[10px] text-slate-400 mt-1">Average campus stress</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature 21: Department Stress Heatmap */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-600"><Building2 className="size-5" /></div>
              <h3 className="font-bold text-slate-900">Departmental Stress Heatmap</h3>
            </div>
            <Badge variant="outline">Live Feed</Badge>
          </div>
          <div className="space-y-4">
            {deptHeatmap.slice(0, 5).map((dept: any, i: number) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-24 text-sm font-semibold text-slate-600 truncate">{dept.department}</div>
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${
                      dept.avgStress > 70 ? "bg-rose-500" : dept.avgStress > 50 ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${dept.avgStress}%` }}
                  />
                </div>
                <div className="w-12 text-right text-xs font-bold text-slate-900">{dept.avgStress}%</div>
                <div className="w-20 text-right">
                  <Badge className={dept.riskCount > 5 ? "bg-rose-100 text-rose-700 border-none" : "bg-slate-100 text-slate-600 border-none"}>
                    {dept.riskCount} flags
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Feature 23: Residence Comparison */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-600"><MapPin className="size-5" /></div>
            <h3 className="font-bold text-slate-900">Residence Wellness Comparison</h3>
          </div>
          <div className="grid grid-cols-2 gap-8 h-full">
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
              <p className="text-xs font-bold text-indigo-600 uppercase mb-2">Hostel Students</p>
              <div className="text-3xl font-black text-indigo-900">{residenceComp.hostel.avgScore}</div>
              <p className="text-[10px] text-indigo-500 mt-1">Wellness Score</p>
              <div className="mt-4 w-full h-1 bg-indigo-200 rounded-full">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${residenceComp.hostel.avgScore}%` }} />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-teal-50/50 border border-teal-100">
              <p className="text-xs font-bold text-teal-600 uppercase mb-2">Day Scholars</p>
              <div className="text-3xl font-black text-teal-900">{residenceComp.dayScholar.avgScore}</div>
              <p className="text-[10px] text-teal-500 mt-1">Wellness Score</p>
              <div className="mt-4 w-full h-1 bg-teal-200 rounded-full">
                <div className="h-full bg-teal-600 rounded-full" style={{ width: `${residenceComp.dayScholar.avgScore}%` }} />
              </div>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-center gap-4">
             <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-xs font-medium text-slate-600">Hostel Risk: {residenceComp.hostel.riskPct}%</span>
             </div>
             <div className="w-px h-3 bg-slate-200" />
             <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-slate-600">Day Scholar Risk: {residenceComp.dayScholar.riskPct}%</span>
             </div>
          </div>
        </Card>
      </div>

      {/* Feature 22: Exam Week Stress Analytics */}
      <Card className="p-6 bg-slate-900 text-white overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-white/10 text-white"><GraduationCap className="size-5" /></div>
            <div>
              <h3 className="font-bold text-white">Exam-Week Intelligence</h3>
              <p className="text-xs text-white/50">Predictive stress analysis for upcoming assessments</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-1">
              <p className="text-[10px] text-white/40 uppercase font-bold">Stress Increase</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-rose-400">+{examStats.stressIncrease}%</span>
                <TrendingUp className="size-4 text-rose-400" />
              </div>
              <p className="text-xs text-white/60">Compared to baseline weeks</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-white/40 uppercase font-bold">Peak Stress Day</p>
              <div className="text-xl font-bold text-white">{new Date(examStats.peakDay).toLocaleDateString()}</div>
              <p className="text-xs text-white/60">Projected highest acuity</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-white/40 uppercase font-bold">High-Risk Dept</p>
              <div className="text-xl font-bold text-indigo-400">{examStats.mostAffectedDept}</div>
              <p className="text-xs text-white/60">Priority outreach target</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 opacity-10">
           <Activity className="size-32" />
        </div>
      </Card>
    </div>
  );
}
