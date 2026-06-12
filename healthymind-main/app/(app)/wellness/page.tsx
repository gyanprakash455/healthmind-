import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, CheckCircle2, Clock, Activity, ShieldAlert } from "lucide-react";
import { WellnessEngine } from "@/lib/wellness/engine";
import { getCurrentUser } from "@/lib/auth/session";
import { TenantGuard } from "@/lib/security/tenant-guard";


export default async function WellnessPage() {
  const user = await getCurrentUser();
  const { tenantId } = await TenantGuard.fromSession();


  const { level, exercises } = await WellnessEngine.getRecommendations(user.id, tenantId ?? "");

  const getRiskColor = (l: string) => {
    switch (l) {
      case 'critical': return 'text-rose-600 bg-rose-50 border-rose-200';
      case 'high': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'moderate': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    }
  };

  return (
    <div className="grid gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">Your Wellness Routine</h1>
          <p className="mt-2 text-[var(--muted)]">Personalized exercises based on your recent check-ins.</p>
        </div>
        
        {level === 'critical' && (
          <Button className="rounded-full bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-md">
            <ShieldAlert className="size-4" /> Immediate Support
          </Button>
        )}
      </div>

      <Card className={`p-4 border ${getRiskColor(level)} flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <Activity className="size-5" />
          <span className="font-medium">Current Status: {level.toUpperCase()}</span>
        </div>
        <span className="text-sm">Recommendations are tailored to your current needs.</span>
      </Card>

      <div className="mt-4">
        <h2 className="text-xl font-semibold mb-4">Recommended Exercises</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((ex: any) => (
            <Card key={ex.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">{ex.category}</span>
                  <span className="flex items-center text-xs text-[var(--muted)]"><Clock className="size-3 mr-1"/> {ex.duration_minutes} min</span>
                </div>
                <h3 className="font-bold text-lg mb-2">{ex.title}</h3>
                <p className="text-sm text-[var(--muted)]">{ex.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <Button className="w-full gap-2 rounded-xl">
                  <Play className="size-4" /> Start
                </Button>
              </div>
            </Card>
          ))}
        </div>
        {exercises.length === 0 && (
          <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed">
            No recommended exercises currently.
          </div>
        )}
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Your Progress</h2>
        <Card className="p-6">
          <div className="flex items-center gap-6">
            <div className="flex-shrink-0 relative flex items-center justify-center">
              <svg className="size-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 * 0.4} className="text-[var(--brand)]" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">4</span>
                <span className="text-[10px] uppercase font-semibold text-[var(--muted)]">Streak</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Consistency is key</h3>
              <p className="text-sm text-[var(--muted)] mt-1">You've completed exercises for 4 consecutive days. Keep it up!</p>
              <div className="flex gap-2 mt-3">
                {['M','T','W','T','F','S','S'].map((day, i) => (
                  <div key={i} className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i < 4 ? 'bg-[var(--brand)] text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {day}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
