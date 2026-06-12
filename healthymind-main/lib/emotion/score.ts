import {
  type EmotionSignals,
  type EmotionSnapshot,
  EmotionLabel,
  Risk,
} from "@/lib/domain/types/emotion";

const WEIGHTS = {
  mood: 0.24,
  motivation: 0.14,
  energy: 0.10,
  sleep: 0.08,
  sentiment: 0.14,
  engagement: 0.10,
  goal_score: 0.08,
} as const;

const STRESS_PENALTY = 0.18;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function countSignals(s: EmotionSignals): number {
  let n = 4; // mood, stress, motivation, energy always present
  if (s.sleep != null) n++;
  if (s.sentiment != null) n++;
  if (s.engagement != null) n++;
  if (s.goal_score != null) n++;
  return n;
}

export function computeScore(signals: EmotionSignals): number {
  const base =
    (signals.mood ?? 50) * WEIGHTS.mood +
    (signals.motivation ?? 50) * WEIGHTS.motivation +
    (signals.energy ?? 50) * WEIGHTS.energy +
    (signals.sleep ?? 50) * WEIGHTS.sleep +
    (signals.sentiment ?? 50) * WEIGHTS.sentiment +
    (signals.engagement ?? 50) * WEIGHTS.engagement +
    (signals.goal_score ?? 50) * WEIGHTS.goal_score;

  const penalty = signals.stress * STRESS_PENALTY;
  return clamp(Math.round(base - penalty), 0, 100);
}

export function computeConfidence(signals: EmotionSignals, recencyMinutes = 0): number {
  const signalCount = countSignals(signals);
  const recencyBonus = recencyMinutes < 60 ? 15 : recencyMinutes < 360 ? 8 : 0;
  return Math.min(100, signalCount * 14 + recencyBonus);
}

export function resolveLabel(score: number): EmotionLabel {
  if (score >= 88) return EmotionLabel.THRIVING;
  if (score >= 72) return EmotionLabel.POSITIVE;
  if (score >= 58) return EmotionLabel.STABLE;
  if (score >= 42) return EmotionLabel.MILD_STRESS;
  if (score >= 24) return EmotionLabel.HIGH_STRESS;
  return EmotionLabel.BURNOUT_RISK;
}

export function resolveRisk(
  score: number,
  stress: number,
  trend: number,
  crisis: boolean
): Risk {
  if (crisis) return Risk.CRITICAL;
  if (stress >= 90) return Risk.HIGH;
  const base =
    score < 24 ? Risk.HIGH : score < 42 ? Risk.MEDIUM : Risk.LOW;
  // trend override: declining ≥18 → minimum MEDIUM
  if (trend <= -18 && base === Risk.LOW) return Risk.MEDIUM;
  return base;
}

export function computeTrend(
  recent: number[],
  previous: number[]
): number {
  if (!recent.length || !previous.length) return 0;
  const avgRecent = recent.reduce((a, b) => a + b, 0) / recent.length;
  const avgPrev = previous.reduce((a, b) => a + b, 0) / previous.length;
  return Math.round(avgRecent - avgPrev);
}

export function resolveActions(
  score: number,
  stress: number,
  energy: number,
  motivation: number,
  trend: number
): string[] {
  const actions: string[] = [];
  if (stress > 75) {
    actions.push("Try a 2-minute breathing exercise");
    actions.push("Book a counselor session");
  }
  if (energy < 40) {
    actions.push("Rest and recharge — hydrate");
    actions.push("Take a 15-minute power nap");
  }
  if (motivation < 45) {
    actions.push("Set one small micro-goal for today");
    actions.push("Review your completed goals for a boost");
  }
  if (trend <= -10) {
    actions.push("Write a quick journal reflection");
    actions.push("Do a check-in to track your progress");
  }
  if (!actions.length) {
    actions.push("Keep your momentum — you're doing great!");
  }
  return actions.slice(0, 4);
}

export function buildSnapshot(
  signals: EmotionSignals,
  trend: number,
  crisis = false
): EmotionSnapshot {
  const score = computeScore(signals);
  const confidence = computeConfidence(signals);
  const label = resolveLabel(score);
  const risk = resolveRisk(score, signals.stress, trend, crisis);
  const actions = resolveActions(
    score,
    signals.stress,
    signals.energy ?? 50,
    signals.motivation ?? 50,
    trend
  );

  const factors: Record<string, number> = {
    mood: signals.mood,
    stress: signals.stress,
  };
  if (signals.motivation != null) factors.motivation = signals.motivation;
  if (signals.energy != null) factors.energy = signals.energy;
  if (signals.sleep != null) factors.sleep = signals.sleep;
  if (signals.sentiment != null) factors.sentiment = signals.sentiment;
  if (signals.engagement != null) factors.engagement = signals.engagement;
  if (signals.goal_score != null) factors.goal_score = signals.goal_score;

  return {
    score,
    label,
    risk,
    trend,
    confidence,
    actions,
    factors,
    updated_at: new Date().toISOString(),
  };
}
