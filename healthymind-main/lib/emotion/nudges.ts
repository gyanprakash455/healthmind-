/**
 * Features 15-20: AI Coping Engine + Smart Nudges + Alert Rules
 * 15. AI coping recommendation engine
 * 16. Smart nudges by trend
 * 17. Auto counselor booking suggestion
 * 18. Risk escalation rules engine
 * 19. Consecutive bad-days alert
 * 20. Silent disengagement detector
 */

import type { EmotionLog } from "@/lib/domain/types/emotion";
import { predictBurnout, computeVolatility, detectMotivationDecline } from "./analytics";

// ─── Feature 15: AI coping recommendation engine ──────────────
export interface CopingRecommendation {
  id: string;
  title: string;
  description: string;
  category: "breathing" | "movement" | "social" | "cognitive" | "rest" | "professional";
  urgency: "low" | "medium" | "high" | "critical";
  duration: string;
}

const COPING_LIBRARY: CopingRecommendation[] = [
  { id: "breath-box", title: "Box Breathing", description: "Inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 4 cycles.", category: "breathing", urgency: "high", duration: "3 min" },
  { id: "breath-478", title: "4-7-8 Breathing", description: "Inhale 4s, hold 7s, exhale 8s. Calms the nervous system.", category: "breathing", urgency: "medium", duration: "5 min" },
  { id: "grounding", title: "5-4-3-2-1 Grounding", description: "Name 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.", category: "cognitive", urgency: "high", duration: "3 min" },
  { id: "walk", title: "Mindful Walk", description: "Take a 10-minute walk outside. Focus on your surroundings.", category: "movement", urgency: "low", duration: "10 min" },
  { id: "stretch", title: "Desk Stretch", description: "Neck rolls, shoulder shrugs, wrist circles, standing hamstring stretch.", category: "movement", urgency: "low", duration: "5 min" },
  { id: "journal", title: "Emotion Journal", description: "Write freely for 5 minutes about how you feel right now.", category: "cognitive", urgency: "medium", duration: "5 min" },
  { id: "gratitude", title: "Gratitude List", description: "Write 3 things you're grateful for today.", category: "cognitive", urgency: "low", duration: "3 min" },
  { id: "reframe", title: "Thought Reframing", description: "Identify one negative thought. Write a balanced alternative.", category: "cognitive", urgency: "medium", duration: "5 min" },
  { id: "friend", title: "Reach Out", description: "Text or call a friend. Social connection reduces stress.", category: "social", urgency: "medium", duration: "5 min" },
  { id: "nap", title: "Power Nap", description: "Set an alarm for 20 minutes. Rest in a quiet, dark space.", category: "rest", urgency: "medium", duration: "20 min" },
  { id: "hydrate", title: "Hydrate + Snack", description: "Drink a glass of water and eat something nutritious.", category: "rest", urgency: "low", duration: "5 min" },
  { id: "counselor", title: "Book Counselor", description: "Schedule a session with your campus counselor.", category: "professional", urgency: "critical", duration: "30 min" },
  { id: "crisis-line", title: "Crisis Helpline", description: "Call 988 or text HOME to 741741 for immediate support.", category: "professional", urgency: "critical", duration: "Immediate" },
  { id: "body-scan", title: "Body Scan Meditation", description: "Lie down, slowly scan from toes to head, releasing tension.", category: "breathing", urgency: "medium", duration: "10 min" },
  { id: "music", title: "Calming Playlist", description: "Listen to calming music or nature sounds for 10 minutes.", category: "rest", urgency: "low", duration: "10 min" },
];

export function getCopingRecommendations(
  score: number, stress: number, energy: number, motivation: number,
  trend: number, flags: string[]
): CopingRecommendation[] {
  const recs: CopingRecommendation[] = [];
  const isCrisis = flags.includes("crisis");

  if (isCrisis) {
    recs.push(COPING_LIBRARY.find(c => c.id === "crisis-line")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "counselor")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "grounding")!);
    return recs;
  }

  if (stress > 80) {
    recs.push(COPING_LIBRARY.find(c => c.id === "breath-box")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "grounding")!);
  } else if (stress > 60) {
    recs.push(COPING_LIBRARY.find(c => c.id === "breath-478")!);
  }

  if (energy < 30) {
    recs.push(COPING_LIBRARY.find(c => c.id === "nap")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "hydrate")!);
  }

  if (motivation < 40) {
    recs.push(COPING_LIBRARY.find(c => c.id === "gratitude")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "journal")!);
  }

  if (flags.includes("loneliness") || flags.includes("isolation")) {
    recs.push(COPING_LIBRARY.find(c => c.id === "friend")!);
  }

  if (flags.includes("frustration")) {
    recs.push(COPING_LIBRARY.find(c => c.id === "reframe")!);
  }

  if (trend <= -10) {
    recs.push(COPING_LIBRARY.find(c => c.id === "counselor")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "journal")!);
  }

  if (score > 72 && !recs.length) {
    recs.push(COPING_LIBRARY.find(c => c.id === "walk")!);
    recs.push(COPING_LIBRARY.find(c => c.id === "music")!);
  }

  // Deduplicate and limit
  const unique = [...new Map(recs.filter(Boolean).map(r => [r.id, r])).values()];
  return unique.slice(0, 4);
}

// ─── Feature 16: Smart nudges by trend ────────────────────────
export interface SmartNudge {
  type: "checkin" | "breathing" | "counselor" | "goal" | "social" | "journal" | "celebrate";
  message: string;
  priority: number;
}

export function generateNudges(logs: EmotionLog[]): SmartNudge[] {
  const nudges: SmartNudge[] = [];
  if (!logs.length) {
    nudges.push({ type: "checkin", message: "Start your wellness journey with a daily check-in!", priority: 1 });
    return nudges;
  }

  const recent = logs.slice(-7);
  const avgScore = recent.reduce((a, b) => a + b.score, 0) / recent.length;
  const avgStress = recent.reduce((a, b) => a + b.stress, 0) / recent.length;
  const trend = recent.length >= 4 ?
    (recent.slice(-2).reduce((a, b) => a + b.score, 0) / 2) -
    (recent.slice(0, 2).reduce((a, b) => a + b.score, 0) / 2) : 0;

  // Hours since last log
  const hoursSince = (Date.now() - new Date(logs[logs.length - 1].created_at).getTime()) / 3600000;
  if (hoursSince > 20) {
    nudges.push({ type: "checkin", message: "You haven't checked in today. How are you feeling?", priority: 1 });
  }

  if (trend < -8) {
    nudges.push({ type: "journal", message: "Your scores are trending down. A journal entry can help you process.", priority: 2 });
  }

  if (avgStress > 65) {
    nudges.push({ type: "breathing", message: "Your stress has been elevated. Try a quick breathing exercise.", priority: 2 });
  }

  if (avgScore > 80 && trend >= 0) {
    nudges.push({ type: "celebrate", message: "You're thriving! Keep up the great work. 🌟", priority: 5 });
  }

  const decline = detectMotivationDecline(logs);
  if (decline.declining) {
    nudges.push({ type: "goal", message: "Your motivation is declining. Set one small win for today.", priority: 3 });
  }

  return nudges.sort((a, b) => a.priority - b.priority).slice(0, 3);
}

// ─── Feature 17: Auto counselor booking suggestion ────────────
export function shouldSuggestCounselor(logs: EmotionLog[]): { suggest: boolean; reason: string; urgency: "routine" | "urgent" | "immediate"; } {
  if (logs.length < 3) return { suggest: false, reason: "", urgency: "routine" };

  const recent = logs.slice(-7);
  const avgScore = recent.reduce((a, b) => a + b.score, 0) / recent.length;
  const avgStress = recent.reduce((a, b) => a + b.stress, 0) / recent.length;
  const burnout = predictBurnout(logs);
  const lowDays = recent.filter(l => l.score < 35).length;

  if (lowDays >= 3) return { suggest: true, reason: `${lowDays} days with critically low scores this week`, urgency: "immediate" };
  if (burnout.risk > 60) return { suggest: true, reason: `Burnout risk at ${burnout.risk}%: ${burnout.factors.join(", ")}`, urgency: "urgent" };
  if (avgStress > 75) return { suggest: true, reason: "Sustained elevated stress levels", urgency: "urgent" };
  if (avgScore < 40) return { suggest: true, reason: "Below-threshold wellness score average", urgency: "urgent" };
  if (avgScore < 55) return { suggest: true, reason: "Wellness score trending below healthy baseline", urgency: "routine" };

  return { suggest: false, reason: "", urgency: "routine" };
}

// ─── Feature 18: Risk escalation rules engine ─────────────────
export interface EscalationResult {
  escalate: boolean;
  level: "none" | "monitor" | "outreach" | "immediate";
  reasons: string[];
  actions: string[];
}

export function evaluateEscalation(logs: EmotionLog[]): EscalationResult {
  const reasons: string[] = [];
  const actions: string[] = [];
  let level: EscalationResult["level"] = "none";

  if (logs.length < 2) return { escalate: false, level, reasons, actions };

  const recent = logs.slice(-7);
  const burnout = predictBurnout(logs);
  const vol = computeVolatility(logs);
  const consecutive = detectConsecutiveBadDays(logs);
  const disengaged = detectDisengagement(logs);

  if (consecutive.count >= 5) {
    level = "immediate"; reasons.push(`${consecutive.count} consecutive low-score days`);
    actions.push("Assign counselor for immediate outreach");
  }
  if (burnout.risk > 75) {
    level = level === "immediate" ? level : "outreach";
    reasons.push(`Burnout risk: ${burnout.risk}%`);
    actions.push("Schedule intervention session");
  }
  if (vol.volatility > 70) {
    if (level === "none") level = "monitor";
    reasons.push(`High emotional volatility: ${vol.volatility}`);
    actions.push("Monitor for pattern stabilization");
  }
  if (disengaged.disengaged) {
    if (level === "none") level = "outreach";
    reasons.push(`Silent disengagement: ${disengaged.daysSilent} days`);
    actions.push("Send welfare check notification");
  }
  if (recent.some(l => l.risk === "CRITICAL")) {
    level = "immediate";
    reasons.push("Critical risk flag detected");
    actions.push("Priority counselor assignment");
  }

  return { escalate: level !== "none", level, reasons, actions };
}

// ─── Feature 19: Consecutive bad-days alert ───────────────────
export function detectConsecutiveBadDays(logs: EmotionLog[]): { count: number; startDate: string; alert: boolean; } {
  if (!logs.length) return { count: 0, startDate: "", alert: false };

  // Group by day, get daily averages
  const byDay: Record<string, number[]> = {};
  logs.forEach(l => {
    const d = l.created_at.slice(0, 10);
    if (!byDay[d]) byDay[d] = [];
    byDay[d].push(l.score);
  });

  const dailyAvg = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, scores]) => ({ date, avg: scores.reduce((a, b) => a + b, 0) / scores.length }));

  // Count consecutive bad days from end
  let count = 0;
  let startDate = "";
  for (let i = dailyAvg.length - 1; i >= 0; i--) {
    if (dailyAvg[i].avg < 42) {
      count++;
      startDate = dailyAvg[i].date;
    } else break;
  }

  return { count, startDate, alert: count >= 3 };
}

// ─── Feature 20: Silent disengagement detector ────────────────
export function detectDisengagement(logs: EmotionLog[]): {
  disengaged: boolean; daysSilent: number; lastActivity: string; riskLevel: string;
} {
  if (!logs.length) return { disengaged: true, daysSilent: 999, lastActivity: "never", riskLevel: "high" };

  const lastLog = logs[logs.length - 1];
  const daysSilent = Math.floor((Date.now() - new Date(lastLog.created_at).getTime()) / 86400000);

  // Check frequency decline
  const recentMonth = logs.filter(l => {
    const age = (Date.now() - new Date(l.created_at).getTime()) / 86400000;
    return age <= 30;
  });
  const prevMonth = logs.filter(l => {
    const age = (Date.now() - new Date(l.created_at).getTime()) / 86400000;
    return age > 30 && age <= 60;
  });

  const freqDecline = prevMonth.length > 0 && recentMonth.length < prevMonth.length * 0.4;

  const disengaged = daysSilent >= 5 || freqDecline;
  const riskLevel = daysSilent >= 10 ? "critical" : daysSilent >= 5 ? "high" : freqDecline ? "medium" : "low";

  return { disengaged, daysSilent, lastActivity: lastLog.created_at, riskLevel };
}
