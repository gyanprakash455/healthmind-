"use client";

import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  Download, 
  Plus, 
  Briefcase,
  User,
  Clock,
  BarChart3
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActivityTimeline, TimelineItem } from "@/components/dashboard/activity-timeline";

const timelineData: TimelineItem[] = [
  { id: '1', title: 'Daily Check-in', description: 'Mood recorded as "Energetic"', time: '2h ago', type: 'activity' },
  { id: '2', title: 'Goal Completed', description: 'Mindful Morning habit streak reached 5 days', time: 'Yesterday', type: 'wellness', icon: <CheckCircle2 className="size-4" /> },
  { id: '3', title: 'Stress Alert', description: 'Elevated stress detected during study session', time: '2 days ago', type: 'alert', icon: <AlertTriangle className="size-4" /> },
  { id: '4', title: 'Counselor Meeting', description: 'Monthly wellness review with Dr. Sarah', time: '4 days ago', type: 'activity', icon: <Users className="size-4" /> },
];

export default function Student360Page() {
  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg">
            <User className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Student 360 Profile</h1>
            <p className="text-slate-500">Aggregated wellness and academic intelligence.</p>
          </div>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="rounded-full gap-2">
              <Download className="size-4" /> Export Data
           </Button>
           <Button className="rounded-full gap-2 bg-indigo-600 hover:bg-indigo-700">
              <Plus className="size-4" /> Log Session
           </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Metrics & Predictions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard label="Dropout Risk" value="Low" detail="Based on engagement trends." icon={<TrendingUp className="size-4 text-emerald-500" />} />
            <MetricCard label="Burnout Risk" value="Moderate" detail="High study hours detected." icon={<AlertTriangle className="size-4 text-amber-500" />} />
          </div>

          <Card className="p-6">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-lg">Activity Timeline</h3>
                <Badge variant="outline" className="text-[10px] uppercase font-bold text-slate-400">Real-time Sync</Badge>
             </div>
             <ActivityTimeline items={timelineData} />
          </Card>
        </div>

        {/* Right Column: Status & Goals */}
        <div className="space-y-6">
          <Card className="p-6 bg-slate-900 text-white border-none shadow-xl shadow-slate-200 overflow-hidden relative">
             <div className="absolute top-0 right-0 p-4 opacity-10">
                <Briefcase className="size-24" />
             </div>
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Placement Readiness</h3>
             <div className="text-4xl font-black mb-2">78%</div>
             <p className="text-xs text-slate-400 mb-6">You are in the top 15% of your cohort.</p>
             <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[78%] transition-all duration-1000" />
             </div>
          </Card>

          <Card className="p-6">
             <h3 className="font-bold mb-4">Core Focus Areas</h3>
             <div className="space-y-4">
                {[
                  { label: "Mindfulness", level: 85, color: "bg-emerald-500" },
                  { label: "Sleep Quality", level: 62, color: "bg-blue-500" },
                  { label: "Physical Activity", level: 45, color: "bg-amber-500" }
                ].map(skill => (
                  <div key={skill.label}>
                    <div className="flex justify-between text-xs mb-1.5">
                       <span className="font-medium text-slate-600">{skill.label}</span>
                       <span className="font-bold">{skill.level}%</span>
                    </div>
                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                       <div className={`h-full ${skill.color} transition-all`} style={{ width: `${skill.level}%` }} />
                    </div>
                  </div>
                ))}
             </div>
          </Card>

          <Card className="p-6 border-indigo-100 bg-indigo-50/10">
             <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <BarChart3 className="size-4 text-indigo-600" /> Quick Stats
             </h3>
             <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                   <div className="text-lg font-black">14</div>
                   <div className="text-[10px] text-slate-400 uppercase font-bold">Habits</div>
                </div>
                <div className="text-center p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                   <div className="text-lg font-black">5d</div>
                   <div className="text-[10px] text-slate-400 uppercase font-bold">Streak</div>
                </div>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
