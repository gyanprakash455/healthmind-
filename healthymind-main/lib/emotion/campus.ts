/**
 * Features 21-25: Admin Campus Analytics
 * 21. Department stress heatmap
 * 22. Exam-week stress analytics
 * 23. Hostel vs day-scholar comparison
 * 24. Anonymous campus wellness index
 * 25. Export PDF emotional wellness report (data layer)
 */

import type { EmotionLog } from "@/lib/domain/types/emotion";

// ─── Feature 21: Department stress heatmap ────────────────────
export interface DeptHeatmapEntry {
  department: string;
  avgScore: number;
  avgStress: number;
  studentCount: number;
  riskCount: number;
  intensity: number; // 0-4 scale
}

export function buildDeptHeatmap(
  logs: EmotionLog[],
  deptMap: Record<string, string> // user_id -> department
): DeptHeatmapEntry[] {
  const depts: Record<string, { scores: number[]; stresses: number[]; users: Set<string>; risks: number }> = {};

  logs.forEach(l => {
    const dept = deptMap[l.user_id] ?? "Unknown";
    if (!depts[dept]) depts[dept] = { scores: [], stresses: [], users: new Set(), risks: 0 };
    depts[dept].scores.push(l.score);
    depts[dept].stresses.push(l.stress);
    depts[dept].users.add(l.user_id);
    if (l.risk === "HIGH" || l.risk === "CRITICAL") depts[dept].risks++;
  });

  return Object.entries(depts).map(([department, d]) => {
    const avgScore = Math.round(d.scores.reduce((a, b) => a + b, 0) / d.scores.length);
    const avgStress = Math.round(d.stresses.reduce((a, b) => a + b, 0) / d.stresses.length);
    return {
      department,
      avgScore,
      avgStress,
      studentCount: d.users.size,
      riskCount: d.risks,
      intensity: Math.min(4, Math.round((avgStress / 100) * 4)),
    };
  }).sort((a, b) => b.avgStress - a.avgStress);
}

// ─── Feature 22: Exam-week stress analytics ───────────────────
export interface ExamWeekAnalytics {
  period: string;
  avgStressDuring: number;
  avgStressBefore: number;
  avgStressAfter: number;
  stressIncrease: number;
  mostAffectedDept: string;
  peakDay: string;
}

export function analyzeExamWeekStress(
  logs: EmotionLog[],
  examStart: string,
  examEnd: string,
  deptMap: Record<string, string>
): ExamWeekAnalytics {
  const examStartMs = new Date(examStart).getTime();
  const examEndMs = new Date(examEnd).getTime();
  const weekMs = 7 * 86400000;

  const before = logs.filter(l => {
    const t = new Date(l.created_at).getTime();
    return t >= examStartMs - weekMs && t < examStartMs;
  });
  const during = logs.filter(l => {
    const t = new Date(l.created_at).getTime();
    return t >= examStartMs && t <= examEndMs;
  });
  const after = logs.filter(l => {
    const t = new Date(l.created_at).getTime();
    return t > examEndMs && t <= examEndMs + weekMs;
  });

  const avg = (arr: EmotionLog[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b.stress, 0) / arr.length) : 0;

  // Find most affected department
  const deptStress: Record<string, number[]> = {};
  during.forEach(l => {
    const dept = deptMap[l.user_id] ?? "Unknown";
    if (!deptStress[dept]) deptStress[dept] = [];
    deptStress[dept].push(l.stress);
  });
  const deptAvgs = Object.entries(deptStress).map(([d, s]) => ({ dept: d, avg: s.reduce((a, b) => a + b, 0) / s.length }));
  const mostAffected = deptAvgs.sort((a, b) => b.avg - a.avg)[0]?.dept ?? "N/A";

  // Peak day
  const byDay: Record<string, number[]> = {};
  during.forEach(l => {
    const d = l.created_at.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(l.stress);
  });
  const dayAvgs = Object.entries(byDay).map(([d, s]) => ({ date: d, avg: s.reduce((a, b) => a + b, 0) / s.length }));
  const peakDay = dayAvgs.sort((a, b) => b.avg - a.avg)[0]?.date ?? "N/A";

  const avgBefore = avg(before);
  const avgDuring = avg(during);

  return {
    period: `${examStart} to ${examEnd}`,
    avgStressDuring: avgDuring,
    avgStressBefore: avgBefore,
    avgStressAfter: avg(after),
    stressIncrease: avgDuring - avgBefore,
    mostAffectedDept: mostAffected,
    peakDay,
  };
}

// ─── Feature 23: Hostel vs day-scholar comparison ─────────────
export interface ResidenceComparison {
  hostel: { avgScore: number; avgStress: number; count: number; riskPct: number };
  dayScholar: { avgScore: number; avgStress: number; count: number; riskPct: number };
  delta: { score: number; stress: number };
}

export function compareResidence(
  logs: EmotionLog[],
  residenceMap: Record<string, "hostel" | "day_scholar">
): ResidenceComparison {
  const groups: Record<string, { scores: number[]; stresses: number[]; risks: number; users: Set<string> }> = {
    hostel: { scores: [], stresses: [], risks: 0, users: new Set() },
    day_scholar: { scores: [], stresses: [], risks: 0, users: new Set() },
  };

  logs.forEach(l => {
    const res = residenceMap[l.user_id] ?? "day_scholar";
    groups[res].scores.push(l.score);
    groups[res].stresses.push(l.stress);
    groups[res].users.add(l.user_id);
    if (l.risk === "HIGH" || l.risk === "CRITICAL") groups[res].risks++;
  });

  const calc = (g: typeof groups.hostel) => ({
    avgScore: g.scores.length ? Math.round(g.scores.reduce((a, b) => a + b, 0) / g.scores.length) : 0,
    avgStress: g.stresses.length ? Math.round(g.stresses.reduce((a, b) => a + b, 0) / g.stresses.length) : 0,
    count: g.users.size,
    riskPct: g.scores.length ? Math.round((g.risks / g.scores.length) * 100) : 0,
  });

  const hostel = calc(groups.hostel);
  const dayScholar = calc(groups.day_scholar);

  return {
    hostel,
    dayScholar,
    delta: { score: hostel.avgScore - dayScholar.avgScore, stress: hostel.avgStress - dayScholar.avgStress },
  };
}

// ─── Feature 24: Anonymous campus wellness index ──────────────
export interface CampusWellnessIndex {
  overallScore: number;
  participationRate: number;
  stressIndex: number;
  burnoutRisk: number;
  trend: number;
  rating: "Excellent" | "Good" | "Fair" | "Concerning" | "Critical";
  timestamp: string;
}

export function computeCampusWellnessIndex(
  logs: EmotionLog[],
  totalStudents: number
): CampusWellnessIndex {
  if (!logs.length) return {
    overallScore: 0, participationRate: 0, stressIndex: 0, burnoutRisk: 0,
    trend: 0, rating: "Critical", timestamp: new Date().toISOString(),
  };

  const uniqueUsers = new Set(logs.map(l => l.user_id)).size;
  const participationRate = Math.round((uniqueUsers / Math.max(totalStudents, 1)) * 100);

  const avgScore = Math.round(logs.reduce((a, b) => a + b.score, 0) / logs.length);
  const stressIndex = Math.round(logs.reduce((a, b) => a + b.stress, 0) / logs.length);
  const burnoutRisk = Math.round((logs.filter(l => l.score < 30).length / logs.length) * 100);

  // Trend: compare last 7 days vs prev 7 days
  const now = Date.now();
  const week1 = logs.filter(l => (now - new Date(l.created_at).getTime()) <= 7 * 86400000);
  const week2 = logs.filter(l => {
    const age = now - new Date(l.created_at).getTime();
    return age > 7 * 86400000 && age <= 14 * 86400000;
  });
  const trend = week1.length && week2.length ?
    Math.round((week1.reduce((a, b) => a + b.score, 0) / week1.length) - (week2.reduce((a, b) => a + b.score, 0) / week2.length)) : 0;

  const rating: CampusWellnessIndex["rating"] =
    avgScore >= 80 ? "Excellent" : avgScore >= 65 ? "Good" : avgScore >= 50 ? "Fair" : avgScore >= 35 ? "Concerning" : "Critical";

  return { overallScore: avgScore, participationRate, stressIndex, burnoutRisk, trend, rating, timestamp: new Date().toISOString() };
}

// ─── Feature 25: PDF report data builder ──────────────────────
export interface WellnessReportData {
  studentName: string;
  generatedAt: string;
  period: string;
  summary: { avgScore: number; avgStress: number; avgMood: number; avgEnergy: number; checkins: number };
  timeline: { date: string; score: number }[];
  riskDays: number;
  topConcerns: string[];
  recommendations: string[];
  trend: number;
  volatility: number;
}

export function buildReportData(
  logs: EmotionLog[],
  studentName: string,
  periodLabel: string
): WellnessReportData {
  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

  const timeline = buildDailyTimeline(logs);
  const riskDays = logs.filter(l => l.score < 42).length;

  // Top concerns from risk patterns
  const concerns: string[] = [];
  if (avg(logs.map(l => l.stress)) > 65) concerns.push("Elevated stress levels");
  if (avg(logs.map(l => l.energy ?? 50)) < 40) concerns.push("Low energy patterns");
  if (avg(logs.map(l => l.motivation ?? 50)) < 45) concerns.push("Motivation deficit");
  if (riskDays > 5) concerns.push("Multiple high-risk days");

  const recs: string[] = [];
  if (concerns.includes("Elevated stress levels")) recs.push("Regular breathing exercises recommended");
  if (concerns.includes("Low energy patterns")) recs.push("Review sleep hygiene and nutrition");
  if (concerns.includes("Motivation deficit")) recs.push("Set micro-goals and track progress");
  if (riskDays > 3) recs.push("Consider scheduling counselor appointments");
  if (!recs.length) recs.push("Continue current wellness practices");

  const scores = logs.map(l => l.score);
  const diffs = scores.slice(1).map((s, i) => Math.abs(s - scores[i]));
  const volatility = diffs.length ? Math.min(100, Math.round((diffs.reduce((a, b) => a + b, 0) / diffs.length) * 2.5)) : 0;

  const half = Math.floor(scores.length / 2);
  const trend = scores.length >= 4 ? avg(scores.slice(half)) - avg(scores.slice(0, half)) : 0;

  return {
    studentName,
    generatedAt: new Date().toISOString(),
    period: periodLabel,
    summary: { avgScore: avg(scores), avgStress: avg(logs.map(l => l.stress)), avgMood: avg(logs.map(l => l.mood)), avgEnergy: avg(logs.map(l => l.energy ?? 50)), checkins: logs.length },
    timeline,
    riskDays,
    topConcerns: concerns,
    recommendations: recs,
    trend,
    volatility,
  };
}

function buildDailyTimeline(logs: EmotionLog[]): { date: string; score: number }[] {
  const byDay: Record<string, number[]> = {};
  logs.forEach(l => {
    const d = l.created_at.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(l.score);
  });
  return Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, scores]) => ({ date, score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) }));
}
