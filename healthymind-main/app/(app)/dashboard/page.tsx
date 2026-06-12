import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { LazyMoodChartCard, LazyStudentActivityPie, LazyStudentStepsBar, LazyDynamicChartGrid } from "@/components/dashboard/lazy-charts";
import { ChartConfig } from "@/components/dashboard/dynamic-chart-grid";
import { ShieldAlert, PhoneCall, MessageSquareWarning, Sparkles, Moon, Play, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoodStreak } from "@/components/dashboard/mood-streak";
import { PanicButton } from "@/components/dashboard/panic-button";
import { ReferralCard } from "@/components/dashboard/referral-card";
import { SmartNudge } from "@/components/dashboard/smart-nudge";
import { DailyQuote } from "@/components/dashboard/daily-quote";
import { BreathingCircle } from "@/components/ui/breathing-circle";
import { FeatureGate } from "@/components/subscription/FeatureGate";
import { WellnessRecs } from "@/components/dashboard/wellness-recs";
import { EmotionDashboardGrid } from "@/components/dashboard/emotion-dashboard-grid";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { EmotionService } from "@/lib/services/emotion";
import { getCurrentUser } from "@/lib/auth/session";
import { Suspense } from "react";
import { withContext } from "@/lib/api-guard";

const studentCharts: ChartConfig[] = [
  {
    id: "biometric",
    type: "line",
    title: "1. Live Biometric Sync",
    description: "Real-time focus, stress, and energy levels.",
    metrics: [
      { key: "focus", name: "Focus", color: "#3b82f6", min: 40, max: 100 },
      { key: "stress", name: "Stress", color: "#ef4444", min: 10, max: 80 },
      { key: "energy", name: "Energy", color: "#10b981", min: 20, max: 90 },
    ],
    intervalMs: 2500
  },
  {
    id: "hrv",
    type: "area",
    title: "2. HRV Simulator",
    description: "Heart Rate Variability index flowing over time.",
    metrics: [
      { key: "hrv", name: "HRV (ms)", color: "#ec4899", min: 40, max: 120 },
    ],
    intervalMs: 1800
  }
];

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const data = await EmotionService.getDashboardSnapshot(user.id);

  return (
    <div className="grid gap-4 sm:gap-6">
      <DashboardHeader />
      
      {/* Interactive Safety & Crisis Lifeline */}
      <Card className="p-4 sm:p-5 border-rose-200 bg-[linear-gradient(to_right,rgba(255,241,242,0.8),rgba(255,241,242,0.3))] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 animate-pulse">
            <ShieldAlert className="size-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-rose-900">Need Immediate Support?</h2>
            <p className="text-sm text-rose-800/80 mt-0.5">We're here 24/7. Your safety is our top priority.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="rounded-full border-rose-200 text-rose-700 bg-white hover:bg-rose-50 gap-2">
            <MessageSquareWarning className="size-4" /> Text "HOME" to 741741
          </Button>
          <Button className="rounded-full bg-rose-600 hover:bg-rose-700 text-white gap-2 shadow-md">
            <PhoneCall className="size-4" /> Call Helpline
          </Button>
          <PanicButton />
        </div>
      </Card>

      {/* === EMOTION INFERENCE SYSTEM — PRIMARY ABOVE-FOLD === */}
      <ErrorBoundary name="EmotionDashboardGrid">
        <EmotionDashboardGrid initialData={data} />
      </ErrorBoundary>

      <div className="flex justify-end w-full mb-2">
        <MoodStreak streak={data.analytics?.streak || 1} />
      </div>

      <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard 
          label="Today’s check-in" 
          value={data.snapshot.label} 
          detail={`Confidence: ${Math.round((data.snapshot.confidence || 0.85) * 100)}%`} 
        />
        <MetricCard 
          label="Risk Level" 
          value={String(data.snapshot.risk) === "none" ? "Stable" : data.snapshot.risk} 
          detail={data.analytics?.burnout?.risk === "high" ? "High risk of burnout detected." : "Your resilience trend is positive."} 
        />
        <MetricCard 
          label="Sleep Score" 
          value={String(data.snapshot.factors.sleep || 75)} 
          detail="Optimal. Your REM and Deep sleep cycles are aligned." 
          icon={<Moon className="size-4" />} 
        />
        <MetricCard 
          label="Daily Progress" 
          value={`${Math.round((data.snapshot.factors.goal_score || 0.4) * 100)}%`} 
          detail="Based on your completed wellness micro-tasks." 
        />
      </div>

      <div className="mt-4">
        <FeatureGate featureName="Advanced Analytics">
          <ErrorBoundary name="LivePhysiologicalCharts">
            <LazyDynamicChartGrid 
              title="Live Physiological & Behavioral Analytics" 
              description="Real-time sensor data from your integrated wearables."
              charts={studentCharts} 
            />
          </ErrorBoundary>
        </FeatureGate>
      </div>

      <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 mt-4 sm:mt-6">
        <ErrorBoundary name="MoodChartCard">
          <LazyMoodChartCard entries={data.analytics?.timeline || []} />
        </ErrorBoundary>
        <Card className="p-4 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">Quick actions</h3>
            <p className="text-sm text-[var(--muted)]">Jump straight into your routine.</p>
          </div>
          <SmartNudge />
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-auto">
            {[
              { label: "Check Mood", href: "/mood" },
              { label: "Start Focus Session", href: "/wellness" },
              { label: "Open Chat", href: "/chat" },
              { label: "View Planner", href: "/student/planner" },
              { label: "Book Counselor", href: "/support" },
              { label: "View Insights", href: "/student/reports" },
              { label: "Add Habit", href: "/student/habits" },
              { label: "Voice Journal", href: "/journal/voice" },
            ].map((action) => (
              <a 
                href={action.href} 
                key={action.label} 
                className="rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-sm cursor-pointer hover:bg-white/90 hover:shadow-sm hover:border-[var(--brand)]/30 transition-all font-medium text-[var(--foreground)] block text-center"
              >
                {action.label}
              </a>
            ))}
          </div>
        </Card>
      </div>

      {/* Personalized Wellness Recommendations */}
      <div className="mt-4 sm:mt-6">
        <Card className="p-4 sm:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-[var(--foreground)] flex items-center gap-2">
              <Sparkles className="size-5 text-amber-500" />
              Recommended For You
            </h3>
            <p className="text-sm text-[var(--muted)]">Based on your mood patterns and wellness profile.</p>
          </div>
          <WellnessRecs recommendations={data.analytics?.recommendations} />
        </Card>
      </div>
      
      <div className="mt-4 sm:mt-6">
        <BreathingCircle />
      </div>
    </div>
  );
}
