"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, TrendingDown, Users, AlertTriangle, Search, Filter, Download, ArrowRight } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function RetentionPage() {
  const atRiskStudents = [
    { id: "S101", name: "Alex Johnson", risk: "High", probability: 82, major: "Engineering", signals: ["Low attendance", "Mood drop"] },
    { id: "S102", name: "Sarah Miller", risk: "Medium", probability: 45, major: "Biology", signals: ["Engagement decrease"] },
    { id: "S103", name: "David Chen", risk: "High", probability: 78, major: "Business", signals: ["Missing assignments", "Crisis keyword"] },
    { id: "S104", name: "Emily Davis", risk: "Low", probability: 22, major: "Arts", signals: ["Consistent score"] },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 shadow-sm">
            <ShieldAlert className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Dropout Predictor</h1>
            <p className="text-[var(--muted)]">Early warning system to identify and support students at risk of attrition.</p>
          </div>
        </div>
        <Button className="rounded-full gap-2">
          <Download className="size-4" /> Export Report
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Institution Risk" value="Moderate" detail="4.2% potential attrition rate." icon={<TrendingDown className="size-4 text-rose-500" />} />
        <MetricCard label="High Risk Students" value="12" detail="Requiring immediate outreach." icon={<AlertTriangle className="size-4 text-rose-600" />} />
        <MetricCard label="Intervention Rate" value="68%" detail="Successful retention cases." icon={<Users className="size-4 text-emerald-500" />} />
        <MetricCard label="AI Accuracy" value="94.2%" detail="Based on historical validation." icon={<TrendingDown className="size-4 text-[var(--brand)]" />} />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--muted)]" />
          <Input placeholder="Search students by name, ID or major..." className="pl-10 rounded-2xl h-12" />
        </div>
        <Button variant="outline" className="rounded-2xl h-12 gap-2">
          <Filter className="size-4" /> All Majors
        </Button>
      </div>

      <Card className="overflow-hidden border-slate-100 shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[var(--muted)] font-bold border-b">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Major</th>
                <th className="px-6 py-4">Risk Level</th>
                <th className="px-6 py-4">Probability</th>
                <th className="px-6 py-4">Key Signals</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {atRiskStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-[var(--foreground)]">{student.name}</div>
                    <div className="text-[10px] text-[var(--muted)] font-mono uppercase">{student.id}</div>
                  </td>
                  <td className="px-6 py-4 text-[var(--muted)]">{student.major}</td>
                  <td className="px-6 py-4">
                    <Badge className={`rounded-full px-2 py-0.5 text-[10px] uppercase font-bold ${
                      student.risk === 'High' ? 'bg-rose-100 text-rose-700' : 
                      student.risk === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {student.risk}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${student.probability > 70 ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${student.probability}%` }} />
                      </div>
                      <span className="font-bold">{student.probability}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {student.signals.map(s => (
                        <span key={s} className="bg-slate-100 text-[10px] px-1.5 py-0.5 rounded-md text-slate-600">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="rounded-xl h-9 gap-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                      Outreach <ArrowRight className="size-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-6 border-rose-100 bg-rose-50/20">
        <h3 className="font-semibold text-rose-900 mb-2">Institutional Insight</h3>
        <p className="text-sm text-rose-800/80 leading-relaxed">
          The primary driver of attrition this semester appears to be <strong>Financial Stress</strong> correlating with mid-term academic dips. 82% of at-risk students flagged "financial aid" in their private journals or resource searches.
        </p>
      </Card>
    </div>
  );
}
