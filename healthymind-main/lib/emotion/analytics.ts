/**
 * Emotion Analytics Engine — Features 1-10
 * Burnout predictor, anxiety spike, motivation decline, recovery score,
 * volatility, 30-day timeline, weekly report, monthly heatmap, confidence scoring.
 */

import type { EmotionLog } from "@/lib/domain/types/emotion";

// ─── Feature 1: Real-time score recalculation ─────────────────
export function recalculateScore(logs: EmotionLog[]): number {
  if (!logs.length) return 50;
  const weights = logs.map((l, i) => ({ score: l.score, w: i + 1 }));
  const totalW = weights.reduce((a, b) => a + b.w, 0);
  return Math.round(weights.reduce((a, b) => a + b.score * b.w, 0) / totalW);
}

// ─── Feature 2: 30-day emotion timeline ───────────────────────
export interface TimelinePoint { date: string; score: number; label: string; mood: number; stress: number; }

export function build30DayTimeline(logs: EmotionLog[]): TimelinePoint[] {
  const byDay: Record<string, EmotionLog[]> = {};
  logs.forEach(l => {
    const d = l.created_at.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(l);
  });
  return Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, entries]) => ({
      date,
      score: Math.round(entries.reduce((a, b) => a + b.score, 0) / entries.length),
      label: entries[entries.length - 1].label,
      mood: Math.round(entries.reduce((a, b) => a + b.mood, 0) / entries.length),
      stress: Math.round(entries.reduce((a, b) => a + b.stress, 0) / entries.length),
    }));
}

// ─── Feature 3: Weekly emotion trend report ───────────────────
export interface WeeklyReport {
  avgScore: number; avgStress: number; avgMood: number; avgEnergy: number;
  bestDay: string; worstDay: string; trend: number; checkinCount: number;
  riskDays: number; recommendation: string;
}

export function generateWeeklyReport(logs: EmotionLog[]): WeeklyReport {
  if (!logs.length) return { avgScore: 0, avgStress: 0, avgMood: 0, avgEnergy: 0, bestDay: "-", worstDay: "-", trend: 0, checkinCount: 0, riskDays: 0, recommendation: "Start checking in daily!" };
  const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
  const timeline = build30DayTimeline(logs).slice(-7);
  const scores = timeline.map(t => t.score);
  const bestIdx = scores.indexOf(Math.max(...scores));
  const worstIdx = scores.indexOf(Math.min(...scores));
  const half = Math.floor(scores.length / 2);
  const firstHalf = scores.slice(0, half);
  const secondHalf = scores.slice(half);
  const trend = (secondHalf.length && firstHalf.length) ? avg(secondHalf) - avg(firstHalf) : 0;
  const riskDays = timeline.filter(t => t.score < 42).length;

  let rec = "Keep your momentum going!";
  if (riskDays >= 3) rec = "Consider booking a counselor session this week.";
  else if (trend < -5) rec = "Your trend is declining — try journaling or a breathing exercise.";
  else if (avg(logs.map(l => l.stress)) > 65) rec = "Stress levels are elevated. Prioritize rest and self-care.";

  return {
    avgScore: avg(logs.map(l => l.score)), avgStress: avg(logs.map(l => l.stress)),
    avgMood: avg(logs.map(l => l.mood)), avgEnergy: avg(logs.map(l => l.energy ?? 50)),
    bestDay: timeline[bestIdx]?.date ?? "-", worstDay: timeline[worstIdx]?.date ?? "-",
    trend, checkinCount: logs.length, riskDays, recommendation: rec,
  };
}

// ─── Feature 4: Monthly heatmap calendar ──────────────────────
export interface HeatmapCell { date: string; score: number; intensity: number; }

export function buildMonthlyHeatmap(logs: EmotionLog[]): HeatmapCell[] {
  const byDay: Record<string, number[]> = {};
  logs.forEach(l => {
    const d = l.created_at.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(l.score);
  });
  return Object.entries(byDay).map(([date, scores]) => {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    return { date, score: avg, intensity: Math.round((avg / 100) * 4) }; // 0-4 scale
  });
}

// ─── Feature 5: Burnout predictor model ───────────────────────
export interface BurnoutPrediction { risk: number; factors: string[]; daysToRisk: number; }

export function predictBurnout(logs: EmotionLog[]): BurnoutPrediction {
  if (logs.length < 3) return { risk: 0, factors: [], daysToRisk: 999 };
  const recent = logs.slice(-7);
  const factors: string[] = [];
  let risk = 0;

  const avgStress = recent.reduce((a, b) => a + b.stress, 0) / recent.length;
  const avgEnergy = recent.reduce((a, b) => a + (b.energy ?? 50), 0) / recent.length;
  const avgMotivation = recent.reduce((a, b) => a + (b.motivation ?? 50), 0) / recent.length;
  const scoreDecline = recent.length >= 4 ?
    (recent.slice(0, Math.floor(recent.length / 2)).reduce((a, b) => a + b.score, 0) / Math.floor(recent.length / 2)) -
    (recent.slice(Math.floor(recent.length / 2)).reduce((a, b) => a + b.score, 0) / Math.ceil(recent.length / 2)) : 0;

  if (avgStress > 70) { risk += 25; factors.push("Sustained high stress"); }
  if (avgEnergy < 35) { risk += 25; factors.push("Chronic low energy"); }
  if (avgMotivation < 40) { risk += 20; factors.push("Motivation deficit"); }
  if (scoreDecline > 10) { risk += 20; factors.push("Declining score trajectory"); }
  if (recent.filter(l => l.score < 30).length >= 3) { risk += 10; factors.push("Multiple low-score days"); }

  const daysToRisk = risk > 60 ? 3 : risk > 40 ? 7 : risk > 20 ? 14 : 999;
  return { risk: Math.min(100, risk), factors, daysToRisk };
}

// ─── Feature 6: Anxiety spike detector ────────────────────────
export interface AnxietySpike { detected: boolean; severity: number; timestamp: string; delta: number; }

export function detectAnxietySpikes(logs: EmotionLog[]): AnxietySpike[] {
  const spikes: AnxietySpike[] = [];
  for (let i = 1; i < logs.length; i++) {
    const delta = logs[i].stress - logs[i - 1].stress;
    if (delta >= 25 || logs[i].stress >= 85) {
      spikes.push({
        detected: true, severity: Math.min(100, logs[i].stress),
        timestamp: logs[i].created_at, delta,
      });
    }
  }
  return spikes;
}

// ─── Feature 7: Motivation decline detector ───────────────────
export function detectMotivationDecline(logs: EmotionLog[]): { declining: boolean; rate: number; daysSince: number; } {
  if (logs.length < 3) return { declining: false, rate: 0, daysSince: 0 };
  const recent = logs.slice(-5);
  const motValues = recent.map(l => l.motivation ?? 50);
  const first = motValues.slice(0, 2);
  const last = motValues.slice(-2);
  const avgFirst = first.reduce((a, b) => a + b, 0) / first.length;
  const avgLast = last.reduce((a, b) => a + b, 0) / last.length;
  const rate = Math.round(avgFirst - avgLast);
  return { declining: rate > 15, rate, daysSince: rate > 15 ? recent.length : 0 };
}

// ─── Feature 8: Recovery score after low mood ─────────────────
export function computeRecoveryScore(logs: EmotionLog[]): { score: number; recoveryDays: number; recovered: boolean; } {
  const lowIdx = logs.findIndex(l => l.score < 35);
  if (lowIdx === -1) return { score: 100, recoveryDays: 0, recovered: true };
  const afterLow = logs.slice(lowIdx);
  const recoveryIdx = afterLow.findIndex(l => l.score >= 58);
  if (recoveryIdx === -1) return { score: 0, recoveryDays: afterLow.length, recovered: false };
  const recovery = Math.round(((afterLow[recoveryIdx].score - afterLow[0].score) / (100 - afterLow[0].score)) * 100);
  return { score: Math.max(0, Math.min(100, recovery)), recoveryDays: recoveryIdx, recovered: true };
}

// ─── Feature 9: Emotional volatility score ────────────────────
export function computeVolatility(logs: EmotionLog[]): { volatility: number; label: string; } {
  if (logs.length < 3) return { volatility: 0, label: "Insufficient data" };
  const scores = logs.map(l => l.score);
  const diffs = scores.slice(1).map((s, i) => Math.abs(s - scores[i]));
  const avgDiff = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const volatility = Math.min(100, Math.round(avgDiff * 2.5));
  const label = volatility > 60 ? "High Volatility" : volatility > 30 ? "Moderate" : "Stable";
  return { volatility, label };
}

// ─── Feature 10: Confidence score of predictions ──────────────
export function computePredictionConfidence(logs: EmotionLog[]): number {
  const signalCount = logs.length;
  const recency = logs.length > 0 ? (Date.now() - new Date(logs[logs.length - 1].created_at).getTime()) / 3600000 : 999;
  const consistency = logs.length >= 3 ? computeVolatility(logs).volatility < 40 ? 15 : 0 : 0;
  const base = Math.min(50, signalCount * 5);
  const recencyBonus = recency < 4 ? 20 : recency < 24 ? 10 : 0;
  return Math.min(100, base + recencyBonus + consistency + (signalCount >= 7 ? 15 : 0));
}
