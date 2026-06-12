import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { BarChart3, TrendingUp, TrendingDown, Minus, Clock, ShieldCheck, Flame, MousePointerClick } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { AnalyticsEngine, AnalyticsRole } from "@/lib/analytics/engine";
import { TenantEmotionIntel } from "@/components/admin/tenant-emotion-intel";
import { CampusWellnessDashboard } from "@/components/admin/campus-wellness-dashboard";
import { TenantGuard } from "@/lib/security/tenant-guard";


export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  const roleMap: Record<string, AnalyticsRole> = {
    'admin': 'tenant_admin',
    'counselor': 'counselor',
    'student': 'student'
  };
  const role = roleMap[user.role] || 'student';
  const metrics = await AnalyticsEngine.getMetrics({
    userId: user.id,
    tenantId: (await TenantGuard.fromSession()).tenantId,

    role,
    plan: 'enterprise'
  });

  const topResources = [
    { name: "Anxiety Management Workbook", views: 1842 },
    { name: "Crisis Hotline Guide", views: 920 },
    { name: "Campus Mindfulness Sessions", views: 740 },
    { name: "Financial Aid & Stress", views: 610 },
  ];
  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--brand)]/10">
          <BarChart3 className="size-5 text-[var(--brand)]" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-[var(--foreground)]">Engagement Analytics</h1>
          <p className="text-sm text-[var(--muted)]">Understand how students interact with the platform this month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 mb-8">
        <CampusWellnessDashboard />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {role === 'tenant_admin' && (
          <>
            <MetricCard label="Total Students" value={metrics.total_students?.toString()} detail="Active registered students" />
            <MetricCard label="Counselor Count" value={metrics.counselor_count?.toString()} detail="Available staff" />
            <MetricCard label="Engagement Rate" value={metrics.engagement_rate} detail="Platform activity" />
            <MetricCard label="Seats Used" value={`${metrics.seats_used} / ${metrics.total_seats}`} detail="Allocated seats" />
          </>
        )}
        {role === 'counselor' && (
          <>
            <MetricCard label="Assigned Students" value={metrics.assigned_students?.toString()} detail="Your caseload" />
            <MetricCard label="Appointments Today" value={metrics.appointments_today?.toString()} detail="Scheduled sessions" />
            <MetricCard label="Risk Alerts" value={metrics.risk_alerts?.toString()} detail="Action required" />
            <MetricCard label="Intervention Outcomes" value={metrics.intervention_outcomes} detail="Success rate" />
          </>
        )}
        {role === 'student' && (
          <>
            <MetricCard label="Mood Trend" value={metrics.mood_trend?.toString()} detail="Average score" />
            <MetricCard label="Journal Entries" value={metrics.journal_entries?.toString()} detail="Total reflections" />
            <MetricCard label="Goals Completed" value={metrics.goals_completed?.toString()} detail="Achievements" />
            <MetricCard label="Wellness Score" value={metrics.wellness_score?.toString()} detail="Holistic health" />
          </>
        )}
      </div>

      {role === 'tenant_admin' && (
        <TenantEmotionIntel />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-semibold text-[var(--foreground)] mb-4">Top Resources This Month</h2>
          <div className="space-y-3">
            {topResources.map((res, i) => (
              <div key={res.name} className="flex items-center gap-3">
                <span className="text-xs font-bold text-[var(--muted)] w-4">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-[var(--foreground)]">{res.name}</p>
                    <p className="text-xs text-[var(--muted)]">{res.views.toLocaleString()}</p>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--brand)]"
                      style={{ width: `${(res.views / topResources[0].views) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold text-[var(--foreground)] mb-4">Mood Distribution</h2>
          <div className="space-y-2 mt-4">
            {[{ label: "Very Well (8-10)", pct: 28, color: "bg-emerald-400" }, { label: "Okay (5-7)", pct: 47, color: "bg-amber-400" }, { label: "Struggling (1-4)", pct: 25, color: "bg-red-400" }].map(m => (
              <div key={m.label} className="flex items-center gap-3">
                <p className="text-xs text-[var(--muted)] w-32 shrink-0">{m.label}</p>
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${m.color}`} style={{ width: `${m.pct}%` }} />
                </div>
                <p className="text-xs font-semibold text-[var(--foreground)] w-8 text-right">{m.pct}%</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-4 mt-6">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Triage Time (Avg)</h3>
            <Clock className="size-4 text-[var(--brand)]" />
          </div>
          <div>
            <p className="mt-4 text-3xl font-semibold">14m</p>
            <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500 rounded-full" style={{ width: '90%' }} />
            </div>
            <p className="text-xs text-emerald-600 mt-2 font-medium">Inside 30m SLA</p>
          </div>
        </Card>
        
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Critical Case SLA</h3>
            <ShieldCheck className="size-4 text-rose-500" />
          </div>
          <div>
            <p className="mt-4 text-3xl font-semibold">98.5%</p>
            <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-rose-500 rounded-full" style={{ width: '98.5%' }} />
            </div>
            <p className="text-xs text-slate-500 mt-2 font-medium">Resolved &lt; 5 mins</p>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between border-[var(--brand)]/30 bg-[linear-gradient(135deg,rgba(46,111,104,0.02),rgba(46,111,104,0.08))]">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--foreground)] text-sm">Counselor Workload</h3>
            <Flame className="size-4 text-amber-500" />
          </div>
          <div>
            <p className="mt-4 text-3xl font-semibold text-amber-700">82%</p>
            <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-amber-500 rounded-full" style={{ width: '82%' }} />
            </div>
            <p className="text-xs text-amber-700 mt-2 font-medium">Capacity threshold</p>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[var(--muted)] text-sm">Engagement Funnel</h3>
            <MousePointerClick className="size-4 text-[var(--muted)]" />
          </div>
          <div>
            <p className="mt-4 text-3xl font-semibold">42%</p>
            <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 rounded-full" style={{ width: '42%' }} />
            </div>
            <p className="text-xs text-slate-500 mt-2 font-medium">Weekly Active Users</p>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Department Stress Heatmap</h3>
              <p className="text-sm text-[var(--muted)]">Aggregated distress signals by major</p>
            </div>
          </div>
          <div className="space-y-4 mt-6">
             <div className="flex items-center gap-4">
               <span className="w-24 text-sm font-medium">Engineering</span>
               <div className="flex-1 h-8 bg-rose-100 rounded-md overflow-hidden relative">
                 <div className="absolute top-0 left-0 h-full bg-rose-500 opacity-80" style={{ width: '78%' }} />
               </div>
               <span className="text-sm font-bold w-8 text-right">78</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="w-24 text-sm font-medium">Pre-Med</span>
               <div className="flex-1 h-8 bg-rose-100 rounded-md overflow-hidden relative">
                 <div className="absolute top-0 left-0 h-full bg-amber-500 opacity-80" style={{ width: '65%' }} />
               </div>
               <span className="text-sm font-bold w-8 text-right">65</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="w-24 text-sm font-medium">Arts & Hum</span>
               <div className="flex-1 h-8 bg-rose-100 rounded-md overflow-hidden relative">
                 <div className="absolute top-0 left-0 h-full bg-emerald-500 opacity-80" style={{ width: '32%' }} />
               </div>
               <span className="text-sm font-bold w-8 text-right">32</span>
             </div>
             <div className="flex items-center gap-4">
               <span className="w-24 text-sm font-medium">Business</span>
               <div className="flex-1 h-8 bg-rose-100 rounded-md overflow-hidden relative">
                 <div className="absolute top-0 left-0 h-full bg-blue-500 opacity-80" style={{ width: '45%' }} />
               </div>
               <span className="text-sm font-bold w-8 text-right">45</span>
             </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="text-lg font-semibold">Response Time Dynamics</h3>
              <p className="text-sm text-[var(--muted)]">Average time to triage across cohorts</p>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-center text-center">
            <Clock className="size-10 text-[var(--muted)] mb-4 opacity-50" />
            <p className="text-sm text-[var(--muted)] max-w-sm">Detailed histogram data is synchronizing. The current median resolution velocity is stabilizing at 14 minutes.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
