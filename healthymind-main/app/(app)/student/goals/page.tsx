import { Card } from "@/components/ui/card";
import { Target, Flame, Droplets, Moon, Footprints, Plus, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GoalsPage() {
  const habits = [
    {
      id: "h1",
      title: "Hydration Focus",
      icon: Droplets,
      color: "bg-blue-100 text-blue-600",
      progress: 60,
      target: "8 glasses",
      current: "5 glasses",
      streak: 4,
    },
    {
      id: "h2",
      title: "Deep Sleep",
      icon: Moon,
      color: "bg-indigo-100 text-indigo-600",
      progress: 85,
      target: "8 hours",
      current: "7h 10m",
      streak: 12,
    },
    {
      id: "h3",
      title: "Daily Steps",
      icon: Footprints,
      color: "bg-emerald-100 text-emerald-600",
      progress: 40,
      target: "10,000 steps",
      current: "4,200 steps",
      streak: 2,
    },
  ];

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
            <Target className="size-5 text-[var(--brand)]" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-[var(--foreground)]">Wellness Goals</h1>
            <p className="text-sm text-[var(--muted)]">Track your daily habits and build resilience</p>
          </div>
        </div>
        <Button size="sm" className="rounded-full gap-2">
          <Plus className="size-4" />
          New Habit
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {habits.length === 0 ? (
          <div className="col-span-full">
            <Card className="p-12 flex flex-col items-center justify-center text-center border-dashed bg-slate-50/50 shadow-none">
              <Target className="size-12 text-slate-300 mb-4" />
              <h3 className="text-xl font-medium text-[var(--foreground)]">No goals set</h3>
              <p className="text-sm text-[var(--muted)] mb-6">Create your first goal to start tracking your progress.</p>
              <Button className="gap-2 rounded-xl"><Plus className="size-4" /> Create your first goal</Button>
            </Card>
          </div>
        ) : (
          habits.map((habit) => {
            const Icon = habit.icon;
            return (
              <Card key={habit.id} className="relative overflow-hidden p-6 transition-all hover:shadow-md hover:border-[var(--brand)]/30 group">
                <div className="flex items-start justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${habit.color}`}>
                    <Icon className="size-6" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700">
                    <Flame className="size-3.5 fill-orange-500 text-orange-500" />
                    {habit.streak} Day Streak
                  </div>
                </div>
                
                <div className="mt-6">
                  <h3 className="font-semibold text-lg">{habit.title}</h3>
                  <div className="mt-2 flex items-end justify-between text-sm">
                    <span className="font-medium">{habit.current}</span>
                    <span className="text-[var(--muted)]">{habit.target}</span>
                  </div>
                  
                  {/* Custom Progress Bar */}
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div 
                      className="h-full rounded-full bg-[var(--brand)] transition-all duration-1000 ease-out group-hover:opacity-80" 
                      style={{ width: `${habit.progress}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <Card className="p-6 bg-[linear-gradient(135deg,rgba(46,111,104,0.05),rgba(46,111,104,0.15))] border-[var(--brand)]/20">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <Trophy className="size-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Milestones & Rewards</h3>
              <p className="text-sm text-[var(--muted)]">You're doing great! Keep the momentum.</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {[
              { label: "7-Day Sleep Streak", status: "Unlocked", color: "text-emerald-600 bg-emerald-100" },
              { label: "30-Day Hydration Streak", status: "In Progress (26/30)", color: "text-amber-600 bg-amber-100" },
              { label: "10,000 Steps a Week", status: "In Progress (3/7)", color: "text-blue-600 bg-blue-100" },
            ].map((milestone, i) => (
              <div key={i} className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3 border border-white">
                <span className="font-medium text-sm">{milestone.label}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${milestone.color}`}>
                  {milestone.status}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
           <h3 className="font-semibold text-lg mb-1">Weekly Insights</h3>
           <p className="text-sm text-[var(--muted)] mb-6">AI analysis of your habit correlations.</p>
           
           <div className="space-y-5">
             <div className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-[var(--brand)]">
               <p className="text-sm text-[var(--foreground)]">When you hit your <strong>Deep Sleep</strong> goal, your next-day mood logs show a 24% increase in energy levels.</p>
             </div>
             <div className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-blue-500">
               <p className="text-sm text-[var(--foreground)]">Your <strong>Hydration Focus</strong> is slipping in the afternoons. Try setting a reminder for 3:00 PM.</p>
             </div>
             <div className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-emerald-500">
               <p className="text-sm text-[var(--foreground)]">Consistent <strong>Daily Steps</strong> correlate strongly with reduced stress entries in your private journal.</p>
             </div>
           </div>
           
           <Button variant="secondary" className="w-full mt-6 rounded-full bg-white/50">View Detailed Analytics</Button>
        </Card>
      </div>
    </div>
  );
}
