"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollText, Download, Share2, FileText, TrendingUp, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Badge } from "@/components/ui/badge";

export default function SemesterReportsPage() {
  const reports = [
    { id: 1, name: "Mid-Semester Wellness Audit", date: "April 15, 2026", status: "Generated", size: "1.2 MB" },
    { id: 2, name: "Monthly Mood Summary - March", date: "April 1, 2026", status: "Generated", size: "840 KB" },
    { id: 3, name: "Academic Performance Insight", date: "March 15, 2026", status: "Archived", size: "2.1 MB" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 shadow-sm">
            <ScrollText className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Semester Reports</h1>
            <p className="text-[var(--muted)]">Generate and download comprehensive summaries of your wellness and academic journey.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2">
            <Share2 className="size-4" /> Share Report
          </Button>
          <Button className="rounded-full gap-2">
            <Download className="size-4" /> Download PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6 border-indigo-100 bg-indigo-50/20">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-900">
            <TrendingUp className="size-5" /> Current Standings
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-indigo-800/70">Overall Wellness Score</span>
              <span className="text-xl font-bold text-indigo-900">84/100</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-indigo-800/70">Academic Consistency</span>
              <span className="text-xl font-bold text-indigo-900">92%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-indigo-800/70">Support Interactions</span>
              <span className="text-xl font-bold text-indigo-900">4</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-emerald-100 bg-emerald-50/20">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-emerald-900">
            <CheckCircle2 className="size-5" /> Goal Achievement
          </h2>
          <div className="space-y-4">
             <div className="flex items-center gap-3">
                <div className="size-2 rounded-full bg-emerald-500" />
                <span className="text-sm text-emerald-800/80">Completed 12/15 goals</span>
             </div>
             <div className="flex items-center gap-3">
                <div className="size-2 rounded-full bg-emerald-500" />
                <span className="text-sm text-emerald-800/80">4 Week Mood Streak</span>
             </div>
             <Button variant="link" className="p-0 h-auto text-emerald-700 text-sm">View Goal History</Button>
          </div>
        </Card>

        <Card className="p-6 border-amber-100 bg-amber-50/20">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-amber-900">
            <AlertCircle className="size-5" /> Areas for Growth
          </h2>
          <p className="text-sm text-amber-800/70 leading-relaxed mb-4">
            Your late-night study sessions are increasing. Consider balancing rest and study for better long-term retention.
          </p>
          <Button variant="link" className="p-0 h-auto text-amber-700 text-sm">See Recommendations</Button>
        </Card>
      </div>

      <div className="grid gap-6">
        <h2 className="text-xl font-semibold">Previous Reports</h2>
        <div className="grid gap-3">
          {reports.map((report) => (
            <Card key={report.id} className="p-4 flex items-center justify-between transition-all hover:bg-slate-50 group border-slate-100">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                  <FileText className="size-6" />
                </div>
                <div>
                  <h4 className="font-semibold text-[var(--foreground)]">{report.name}</h4>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--muted)]">
                    <span className="flex items-center gap-1"><Calendar className="size-3" /> {report.date}</span>
                    <span>• {report.size}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`rounded-full px-2 py-0.5 text-[10px] uppercase font-bold border-slate-200 text-slate-500`}>
                  {report.status}
                </Badge>
                <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10">
                  <Download className="size-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
