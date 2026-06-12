"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { BarChart2, Sparkles, Loader2, Calendar } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import type { MoodEntry } from "@/lib/domain/types/core";

const MoodChartCard = dynamic(() => import("@/components/dashboard/mood-chart-card").then(m => m.MoodChartCard), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" /> });
const WeeklyMoodBarChart = dynamic(() => import("@/components/dashboard/mood-charts-chartjs").then(m => m.WeeklyMoodBarChart), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" /> });
const EmotionalSpectrumRadar = dynamic(() => import("@/components/dashboard/mood-charts-chartjs").then(m => m.EmotionalSpectrumRadar), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" /> });
const MoodDistributionDoughnut = dynamic(() => import("@/components/dashboard/mood-charts-chartjs").then(m => m.MoodDistributionDoughnut), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" /> });
const LiveMoodLineChart = dynamic(() => import("@/components/dashboard/mood-charts-chartjs").then(m => m.LiveMoodLineChart), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-2xl" /> });

export default function MoodPage() {
  const { success, error: toastError } = useToast();
  const [analyzing, setAnalyzing] = useState(false);
  const [mood, setMood] = useState("");
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchEntries = async () => {
    try {
      // In a real app, we'd have a GET /api/mood. For now, we'll fetch from history or snapshot
      const res = await fetch("/api/emotion/history", {
        cache: "no-store",
        headers: { "Accept": "application/json" }
      });
      const text = await res.text();
      if (!text) {
        throw new Error(`Empty response from API (Status: ${res.status})`);
      }
      const data = JSON.parse(text);
      if (data.ok || data.success) setEntries(data.entries || []);
    } catch (err) {
      console.error("Failed to fetch mood history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleSubmit = async () => {
    if (!mood) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/mood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: Number(mood),
          label,
          note,
          tags: label ? [label] : []
        }),
      });
      const data = await res.json();
      if (data.success) {
        success("Mood check-in saved. AI is processing your risk level.");
        setMood("");
        setLabel("");
        setNote("");
        fetchEntries();
      } else {
        toastError(data.error?.message || "Failed to save");
      }
    } catch (err) {
      toastError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleExplainStress = async () => {
    setAnalyzing(true);
    try {
      // Real AI Analysis call
      const res = await fetch("/api/emotion/snapshot");
      const data = await res.json();
      if (data.ok && data.analytics?.nudges?.[0]) {
        success(`AI Insight: ${data.analytics.nudges[0].message}`);
      } else {
        success("AI Analysis: Your trends look stable. Keep up the morning walks!");
      }
    } catch (err) {
       toastError("AI Analysis service unavailable");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10">
              <BarChart2 className="size-5 text-[var(--accent)]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">Mood Analytics Suite</h2>
              <p className="text-xs text-[var(--muted)]">Real-time insights powered by your institutional data.</p>
            </div>
          </div>
          <Button 
            className="rounded-full gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={handleExplainStress}
            disabled={analyzing}
          >
            {analyzing ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {analyzing ? "Analyzing..." : "Explain My Stress (AI)"}
          </Button>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          <div className="col-span-1 sm:col-span-2">
            <WeeklyMoodBarChart />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <LiveMoodLineChart />
          </div>
          <div className="col-span-1">
            <EmotionalSpectrumRadar />
          </div>
          <div className="col-span-1">
            <MoodDistributionDoughnut />
          </div>
          <div className="col-span-1 sm:col-span-2">
            <MoodChartCard entries={entries} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:gap-6 sm:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-semibold">Log today's mood</h2>
          <div className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Mood Intensity (1-10)</label>
              <Input 
                type="number" 
                min="1" 
                max="10" 
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="1 = Very Low, 10 = High Energy" 
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Emotion Label</label>
              <Input 
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Anxious, Calm, Hopeful..." 
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-tight">Reflection Note</label>
              <Textarea 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What triggered this feeling?" 
                className="rounded-xl min-h-[100px]"
              />
            </div>
            <Button 
              onClick={handleSubmit} 
              disabled={submitting || !mood}
              className="w-full rounded-xl shadow-lg bg-[var(--brand)] hover:bg-[var(--brand-strong)]"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : "Save Check-in"}
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl font-semibold">History</h3>
             <Calendar className="size-4 text-slate-400" />
          </div>
          <div className="mt-4 grid gap-3 max-h-96 overflow-y-auto pr-1">
            {loading ? (
              <div className="flex justify-center p-8"><Loader2 className="size-6 animate-spin text-slate-300" /></div>
            ) : entries.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No mood history found.</p>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-[var(--border)] bg-white/75 px-4 py-3 text-sm flex items-center justify-between hover:border-[var(--brand)]/30 transition-colors">
                  <div className="flex flex-col">
                    <span className="font-semibold text-[var(--foreground)]">{entry.label || "Check-in"}</span>
                    <span className="text-[10px] text-[var(--muted)]">{new Date(entry.created_at).toLocaleString()}</span>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] font-bold">{entry.mood}/10</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
