/**
 * Canonical Emotion Domain Types
 * Source of Truth for the MindCampus Enterprise Platform
 */

export const EmotionLabel = {
  THRIVING: "THRIVING",
  POSITIVE: "POSITIVE",
  STABLE: "STABLE",
  MILD_STRESS: "MILD_STRESS",
  HIGH_STRESS: "HIGH_STRESS",
  BURNOUT_RISK: "BURNOUT_RISK",
} as const;

export type EmotionLabel = (typeof EmotionLabel)[keyof typeof EmotionLabel];

export const Risk = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
} as const;

export type Risk = (typeof Risk)[keyof typeof Risk];

export interface EmotionSignals {
  mood: number;
  stress: number;
  motivation?: number;
  energy?: number;
  sleep?: number;
  sentiment?: number;
  engagement?: number;
  goal_score?: number;
}

export interface EmotionSnapshot {
  score: number;
  label: EmotionLabel;
  risk: Risk;
  trend: number;
  confidence: number;
  actions: string[];
  factors: Record<string, number>;
  updated_at: string;
}

export interface EmotionLog extends EmotionSignals {
  id: string;
  user_id: string;
  tenant_id: string;
  score: number;
  confidence: number;
  label: EmotionLabel;
  risk: Risk;
  factors: Record<string, number>;
  created_at: string;
}

export interface EmotionAlert {
  id: string;
  user_id: string;
  tenant_id: string;
  severity: Risk;
  vector: string;
  reason: string;
  status: "open" | "ack" | "resolved";
  ack_by?: string;
  ack_at?: string;
  created_at: string;
}

export interface NlpResult {
  sentiment: number;
  flags: string[];
  crisis: boolean;
  crisisSeverity: number;
  keywords: string[];
}

export interface CheckinPayload {
  mood: number;
  stress: number;
  motivation: number;
  energy: number;
  sleep?: number;
}

export interface TenantEmotionAggregate {
  avg_score: number;
  stress_prevalence: number;
  burnout_incidence: number;
  participation_rate: number;
  weekly_delta: number;
  department_heatmap: Record<string, number>;
}
export class EmotionCheckin {
  constructor(
    public readonly userId: string,
    public readonly tenantId: string,
    public readonly signals: EmotionSignals,
    public readonly snapshot: EmotionSnapshot,
    public readonly createdAt: Date = new Date()
  ) {}

  public isHighRisk(): boolean {
    return this.snapshot.risk === "HIGH" || this.snapshot.risk === "CRITICAL";
  }

  public isCritical(): boolean {
    return this.snapshot.risk === "CRITICAL";
  }

  public getSummary(): string {
    return `Mood: ${this.signals.mood}, Risk: ${this.snapshot.risk}, Label: ${this.snapshot.label}`;
  }
}
