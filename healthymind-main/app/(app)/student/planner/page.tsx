"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Plus, Sparkles, CheckCircle2, Clock, Calendar as CalendarIcon, MoreVertical } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function SmartStudyPlannerPage() {
  const tasks = [
    { id: 1, title: "Data Structures - Trees Review", time: "10:00 AM", duration: "1h 30m", priority: "High", status: "pending" },
    { id: 2, title: "Modern History Essay Draft", time: "01:00 PM", duration: "2h", priority: "Medium", status: "completed" },
    { id: 3, title: "Math Assignment - Calculus", time: "04:00 PM", duration: "1h", priority: "High", status: "pending" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 shadow-sm">
            <CalendarCheck className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Smart Study Planner</h1>
            <p className="text-[var(--muted)]">AI-optimized schedule based on your focus peaks.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2 border-emerald-200 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50">
            <Sparkles className="size-4" /> Suggest Schedule
          </Button>
          <Button className="rounded-full gap-2">
            <Plus className="size-4" /> Add Task
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="p-6 lg:col-span-1 border-emerald-100 bg-emerald-50/20">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Clock className="size-4 text-emerald-600" /> Focus Score
          </h2>
          <div className="text-4xl font-bold text-emerald-700">88/100</div>
          <p className="mt-2 text-sm text-emerald-800/70">Your peak focus time is between 10 AM and 1 PM today.</p>
          
          <div className="mt-8 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 opacity-70">Stats Today</div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Completed</span>
              <span className="font-semibold text-emerald-700">12</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Total Hours</span>
              <span className="font-semibold text-emerald-700">6.5h</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-3">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Today's Schedule</h2>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="rounded-xl h-8">Daily</Button>
              <Button variant="ghost" size="sm" className="rounded-xl h-8">Weekly</Button>
            </div>
          </div>

          <div className="space-y-4">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all hover:shadow-md ${task.status === 'completed' ? 'bg-slate-50 opacity-60' : 'bg-white'}`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${task.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                  {task.status === 'completed' ? <CheckCircle2 className="size-5" /> : <CalendarIcon className="size-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`font-semibold truncate ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-[var(--foreground)]'}`}>
                      {task.title}
                    </h4>
                    <Badge variant="outline" className={`text-[10px] uppercase font-bold ${task.priority === 'High' ? 'border-rose-200 text-rose-600 bg-rose-50' : 'border-amber-200 text-amber-600 bg-amber-50'}`}>
                      {task.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-[var(--muted)]">
                    <span className="flex items-center gap-1"><Clock className="size-3" /> {task.time}</span>
                    <span className="flex items-center gap-1">• {task.duration}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {task.status !== 'completed' && (
                    <>
                      <Button size="sm" variant="ghost" className="rounded-xl h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">Done</Button>
                      <Button size="sm" variant="ghost" className="rounded-xl h-8">Reschedule</Button>
                    </>
                  )}
                  <Button variant="ghost" size="icon" className="size-8 rounded-xl"><MoreVertical className="size-4" /></Button>
                </div>
              </div>
            ))}
          </div>
          
          <Button variant="ghost" className="w-full mt-4 text-[var(--muted)] hover:text-[var(--foreground)] gap-2 rounded-2xl h-12 border-dashed border-2">
            <Plus className="size-4" /> Add Task to Schedule
          </Button>
        </Card>
      </div>
    </div>
  );
}
