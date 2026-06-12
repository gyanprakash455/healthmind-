import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, Clock, AlertTriangle, ShieldCheck, ChevronRight } from "lucide-react";
import { demoSupportRequests } from "@/lib/demo-data";
import { RiskEngine } from "@/lib/services/risk-engine";
import Link from "next/link";

export default function TriagePage() {
  const newCases = demoSupportRequests.filter(s => s.status === "new");
  const inProgressCases = demoSupportRequests.filter(s => s.status === "triaged" || s.status === "scheduled");

  // Use the production-grade RiskEngine for prioritization
  const prioritizedQueue = [...demoSupportRequests].sort((a, b) => {
    const scoreA = RiskEngine.analyze({ 
      mood: a.urgency === 'urgent' ? 20 : 60, 
      stress: a.urgency === 'urgent' ? 90 : 40,
      motivation: 50,
      energy: 50
    }).score;
    const scoreB = RiskEngine.analyze({ 
      mood: b.urgency === 'urgent' ? 20 : 60, 
      stress: b.urgency === 'urgent' ? 90 : 40,
      motivation: 50,
      energy: 50
    }).score;
    return scoreB - scoreA;
  });

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "urgent": return "bg-rose-100 text-rose-700 border-rose-200";
      case "high": return "bg-orange-100 text-orange-700 border-orange-200";
      case "medium": return "bg-amber-100 text-amber-700 border-amber-200";
      default: return "bg-emerald-100 text-emerald-700 border-emerald-200";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center justify-between bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-indigo-600 text-white shadow-lg shadow-indigo-100">
            <ClipboardList className="size-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Clinical Triage Queue</h1>
            <p className="text-sm text-slate-500 font-medium">Prioritized by multi-signal risk scoring.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-100 px-3 py-1">LIVE UPDATES</Badge>
          <Badge className="bg-indigo-50 text-indigo-700 border-indigo-100 px-3 py-1">SLA ACTIVE</Badge>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6 border-rose-100 bg-rose-50/20">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100">
              <AlertTriangle className="size-6 text-rose-600" />
            </div>
            <div>
              <p className="text-3xl font-black text-rose-900">{newCases.length}</p>
              <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">Unassigned Critical</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-blue-100 bg-blue-50/20">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100">
              <Clock className="size-6 text-blue-600" />
            </div>
            <div>
              <p className="text-3xl font-black text-blue-900">{inProgressCases.length}</p>
              <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Active Interventions</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-indigo-100 bg-indigo-50/20 lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100">
              <ShieldCheck className="size-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-3xl font-black text-indigo-900">14m</p>
              <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Avg Triage Time</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="rounded-[32px] border-slate-100 overflow-hidden shadow-sm">
        <div className="bg-slate-50/50 px-8 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Prioritized Queue</h2>
          <span className="text-xs font-medium text-slate-500">Sorted by RiskEngine Velocity</span>
        </div>
        <div className="divide-y divide-slate-100">
          {prioritizedQueue.map((req) => {
            const analysis = RiskEngine.analyze({ 
              mood: req.urgency === 'urgent' ? 15 : 65, 
              stress: req.urgency === 'urgent' ? 95 : 35,
              motivation: 50,
              energy: 50
            });
            return (
              <div key={req.id} className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-8 py-6 hover:bg-slate-50 transition-all cursor-pointer">
                <div className="flex items-start gap-6 flex-1 min-w-0">
                  <div className="flex flex-col items-center justify-center shrink-0 w-16 h-16 rounded-[20px] bg-white border-2 border-slate-100 group-hover:border-indigo-200 transition-colors shadow-sm">
                    <span className={`text-2xl font-black ${analysis.score >= 80 ? 'text-rose-600' : analysis.score >= 50 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {Math.round(analysis.score)}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-tighter">Score</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <p className="text-lg font-bold text-slate-900 truncate">Case {req.id}</p>
                      {analysis.level === "CRITICAL" && (
                        <Badge className="bg-rose-600 text-white border-none text-[10px] font-black animate-pulse">CRITICAL</Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 font-medium line-clamp-1">{req.issue_type} — {req.notes}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <span className="flex items-center gap-1.5"><Clock className="size-3.5" /> {req.created_at}</span>
                      {analysis.triggers.length > 0 && (
                        <span className="flex items-center gap-1.5 text-rose-600">
                          <AlertTriangle className="size-3.5" /> {analysis.triggers[0]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right hidden sm:block">
                    <Badge className={`${getUrgencyColor(req.urgency)} px-3 py-1 uppercase font-black text-[10px]`}>{req.urgency}</Badge>
                    <div className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{req.status}</div>
                  </div>
                  <Button className="rounded-full bg-indigo-600 hover:bg-indigo-700 h-12 w-12 p-0 shadow-lg shadow-indigo-100 group-hover:scale-105 transition-transform">
                    <ChevronRight className="size-6 text-white" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
