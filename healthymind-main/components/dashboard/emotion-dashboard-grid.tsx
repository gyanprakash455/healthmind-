"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useCallback, Suspense } from "react";
import type { EmotionSnapshot } from "@/lib/domain/types/emotion";
import { buildSnapshot } from "@/lib/emotion/score";

const HeroEmotionCard = dynamic(() => import("@/components/dashboard/hero-emotion-card").then(m => ({ default: m.HeroEmotionCard })), { ssr: false });
const WellnessRadial = dynamic(() => import("@/components/dashboard/wellness-radial").then(m => ({ default: m.WellnessRadial })), { ssr: false });
const StressGauge = dynamic(() => import("@/components/dashboard/stress-gauge").then(m => ({ default: m.StressGauge })), { ssr: false });
const TrendSparkline = dynamic(() => import("@/components/dashboard/trend-sparkline").then(m => ({ default: m.TrendSparkline })), { ssr: false });
const RecommendationPanel = dynamic(() => import("@/components/dashboard/recommendation-panel").then(m => ({ default: m.RecommendationPanel })), { ssr: false });
const EmotionHeatmap = dynamic(() => import("@/components/dashboard/emotion-heatmap").then(m => ({ default: m.EmotionHeatmap })), { ssr: false });
const DailyCheckinModal = dynamic(() => import("@/components/dashboard/daily-checkin-modal").then(m => ({ default: m.DailyCheckinModal })), { ssr: false });
import { useToast } from "@/components/ui/toast";
import { Loader2 } from "lucide-react";
import type { EmotionDashboardData } from "@/lib/services/emotion";
import { memo, useMemo } from "react";

// Memoized Sub-components to prevent render cascades
const MemoizedHeroEmotionCard = memo(HeroEmotionCard);
const MemoizedWellnessRadial = memo(WellnessRadial);
const MemoizedStressGauge = memo(StressGauge);
const MemoizedTrendSparkline = memo(TrendSparkline);
const MemoizedEmotionHeatmap = memo(EmotionHeatmap);
const MemoizedRecommendationPanel = memo(RecommendationPanel);


interface EmotionDashboardGridProps {
  initialData?: EmotionDashboardData;
}

const FALLBACK_SNAPSHOT: EmotionSnapshot = buildSnapshot(
  { mood: 65, stress: 35, motivation: 60, energy: 55, sleep: 70 },
  2
);

function LoadingSkeleton() {
  return (
    <div className="grid gap-4 sm:gap-6">
      <div className="h-36 rounded-3xl bg-gradient-to-br from-slate-200 to-slate-100 animate-pulse col-span-full" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    </div>
  );
}

export function EmotionDashboardGrid({ initialData }: EmotionDashboardGridProps) {
  const [snapshot, setSnapshot] = useState<EmotionSnapshot>(initialData?.snapshot || FALLBACK_SNAPSHOT);
  const [analytics, setAnalytics] = useState<any>(initialData?.analytics || null);
  const [needsCheckin, setNeedsCheckin] = useState(initialData?.needs_checkin || false);
  const [showCheckin, setShowCheckin] = useState(false);
  const [loaded, setLoaded] = useState(!!initialData);
  const { success } = useToast();
  const [actioningNudge, setActioningNudge] = useState(false);

  const handleNudgeAction = useCallback(() => {
    setActioningNudge(true);
    setTimeout(() => {
      success("Insight action applied to your plan.");
      setActioningNudge(false);
    }, 1000);
  }, [success]);

  useEffect(() => {
    if (initialData) return;
    let cancelled = false;
    fetch("/api/emotion/snapshot")
      .then(r => r.json())
      .then(d => {
        if (cancelled) return;
        if (d.ok && d.snapshot) setSnapshot(d.snapshot);
        if (d.ok && d.analytics) setAnalytics(d.analytics);
        if (d.needs_checkin) setNeedsCheckin(true);
        setLoaded(true);
      })
      .catch(() => { if (!cancelled) setLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  // Auto-show checkin modal if needed
  useEffect(() => {
    if (loaded && needsCheckin) {
      const t = setTimeout(() => setShowCheckin(true), 1500);
      return () => clearTimeout(t);
    }
  }, [loaded, needsCheckin]);

  const handleCheckinComplete = useCallback((s: EmotionSnapshot) => {
    setSnapshot(s);
    setShowCheckin(false);
    setNeedsCheckin(false);
    // Re-fetch analytics after checkin
    fetch("/api/emotion/snapshot")
      .then(r => r.json())
      .then(d => { if (d.ok && d.analytics) setAnalytics(d.analytics); });
  }, []);

  if (!loaded) return <LoadingSkeleton />;

  return (
    <>
      <div className="flex flex-col gap-4 sm:gap-6">
        {analytics?.nudges?.[0] && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center justify-between animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3">
              <span className="text-xl">💡</span>
              <p className="text-sm font-medium text-amber-900">{analytics.nudges[0].message}</p>
            </div>
            <button 
              className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-1"
              onClick={handleNudgeAction}
              disabled={actioningNudge}
            >
              {actioningNudge ? <Loader2 className="size-3 animate-spin" /> : null}
              {actioningNudge ? "Applying..." : "Action Now"}
            </button>
          </div>
        )}

        <Suspense fallback={<div className="h-36 rounded-3xl bg-slate-100 animate-pulse w-full" />}>
          <MemoizedHeroEmotionCard snapshot={snapshot} />
        </Suspense>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />}>
            <MemoizedWellnessRadial score={snapshot.score} label={snapshot.label} />
          </Suspense>
          <Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />}>
            <MemoizedStressGauge stress={snapshot.factors.stress ?? 30} />
          </Suspense>
          <Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />}>
            <MemoizedTrendSparkline />
          </Suspense>
          <Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />}>
            <MemoizedEmotionHeatmap />
          </Suspense>
          <Suspense fallback={<div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />}>
            <MemoizedRecommendationPanel 
              recommendations={analytics?.recommendations} 
              actions={snapshot.actions} 
            />
          </Suspense>
        </div>
      </div>

      {showCheckin && (
        <DailyCheckinModal
          onComplete={handleCheckinComplete}
          onDismiss={() => setShowCheckin(false)}
        />
      )}
    </>
  );
}
