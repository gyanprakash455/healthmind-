"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Plus, Flame, CheckCircle2, TrendingUp, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function HabitBuilderPage() {
  const habits = [
    { id: 1, name: "Morning Meditation", streak: 5, category: "Mindfulness", lastDone: "Today" },
    { id: 2, name: "Daily Coding", streak: 12, category: "Skills", lastDone: "Yesterday" },
    { id: 3, name: "Read 10 Pages", streak: 3, category: "Self Growth", lastDone: "Today" },
    { id: 4, name: "Exercise 30m", streak: 0, category: "Physical", lastDone: "Never" },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 shadow-sm">
            <Target className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Habit Builder</h1>
            <p className="text-[var(--muted)]">Build consistency and track your wellness rituals.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-full gap-2 border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50">
            View Streak
          </Button>
          <Button className="rounded-full gap-2">
            <Plus className="size-4" /> Add Habit
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5 flex flex-col items-center justify-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 mb-3">
            <Flame className="size-5" />
          </div>
          <div className="text-2xl font-bold">12 Days</div>
          <div className="text-xs text-[var(--muted)] uppercase font-bold tracking-wider mt-1">Longest Streak</div>
        </Card>
        <Card className="p-5 flex flex-col items-center justify-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-3">
            <CheckCircle2 className="size-5" />
          </div>
          <div className="text-2xl font-bold">85%</div>
          <div className="text-xs text-[var(--muted)] uppercase font-bold tracking-wider mt-1">Completion Rate</div>
        </Card>
        <Card className="p-5 flex flex-col items-center justify-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 mb-3">
            <Target className="size-5" />
          </div>
          <div className="text-2xl font-bold">4 Active</div>
          <div className="text-xs text-[var(--muted)] uppercase font-bold tracking-wider mt-1">Total Habits</div>
        </Card>
        <Card className="p-5 flex flex-col items-center justify-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-600 mb-3">
            <TrendingUp className="size-5" />
          </div>
          <div className="text-2xl font-bold">+15%</div>
          <div className="text-xs text-[var(--muted)] uppercase font-bold tracking-wider mt-1">Monthly Growth</div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold mb-2">Active Habits</h2>
          {habits.length === 0 ? (
            <Card className="p-12 flex flex-col items-center justify-center text-center border-dashed bg-slate-50/50 shadow-none">
              <Target className="size-12 text-slate-300 mb-4" />
              <h3 className="text-xl font-medium text-[var(--foreground)]">No habits tracked yet</h3>
              <p className="text-sm text-[var(--muted)] mb-6">Start building consistency and tracking your wellness rituals.</p>
              <Button className="gap-2 rounded-xl"><Plus className="size-4" /> Create your first habit</Button>
            </Card>
          ) : (
            habits.map((habit) => (
              <Card key={habit.id} className="p-4 flex items-center justify-between gap-4 transition-all hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${habit.streak > 0 ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400'}`}>
                    <Flame className={habit.streak > 0 ? "animate-pulse" : ""} />
                  </div>
                  <div>
                    <h4 className="font-semibold">{habit.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px] uppercase font-bold border-slate-200 text-slate-500">
                        {habit.category}
                      </Badge>
                      <span className="text-xs text-[var(--muted)]">{habit.streak} day streak</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" className="rounded-xl h-10 gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                    <CheckCircle2 className="size-4" /> Mark Done
                  </Button>
                  <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10">
                    <MoreHorizontal className="size-4 text-[var(--muted)]" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        <Card className="p-6 h-fit sticky top-24">
          <h2 className="text-lg font-semibold mb-4">Habit Insights</h2>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="size-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Streaks are contagious</p>
                <p className="text-xs text-[var(--muted)] mt-1">Users who maintain a 5-day streak are 80% more likely to continue for a month.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="size-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Afternoon slump</p>
                <p className="text-xs text-[var(--muted)] mt-1">You tend to skip physical habits in the late afternoon. Try moving them to 11 AM.</p>
              </div>
            </div>
            <Button variant="outline" className="w-full rounded-2xl mt-4">View All Analytics</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
