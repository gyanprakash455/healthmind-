"use client";

import { TrendingUp, TrendingDown, Minus, Activity, ShieldAlert } from "lucide-react";
import type { EmotionSnapshot } from "@/lib/domain/types/emotion";

const LABEL_CONFIG: Record<string, { gradient: string; text: string; emoji: string }> = {
  THRIVING: { gradient: "from-emerald-500 to-teal-400", text: "text-emerald-50", emoji: "🌟" },
  POSITIVE: { gradient: "from-blue-500 to-indigo-400", text: "text-blue-50", emoji: "😊" },
  STABLE: { gradient: "from-slate-500 to-slate-400", text: "text-slate-50", emoji: "⚖️" },
  MILD_STRESS: { gradient: "from-amber-500 to-orange-400", text: "text-amber-50", emoji: "😰" },
  HIGH_STRESS: { gradient: "from-rose-500 to-red-400", text: "text-rose-50", emoji: "🔥" },
  BURNOUT_RISK: { gradient: "from-red-600 to-rose-500", text: "text-red-50", emoji: "🚨" },
};

const RISK_BADGE: Record<string, string> = {
  LOW: "bg-emerald-200/30 text-emerald-100 border-emerald-300/30",
  MEDIUM: "bg-amber-200/30 text-amber-100 border-amber-300/30",
  HIGH: "bg-rose-200/30 text-rose-100 border-rose-300/30",
  CRITICAL: "bg-red-200/50 text-red-100 border-red-300/50 animate-pulse",
};

export function HeroEmotionCard({ snapshot }: { snapshot: EmotionSnapshot }) {
  const cfg = LABEL_CONFIG[snapshot.label] ?? LABEL_CONFIG.STABLE;
  const TrendIcon = snapshot.trend > 0 ? TrendingUp : snapshot.trend < 0 ? TrendingDown : Minus;
  const trendColor = snapshot.trend > 0 ? "text-emerald-200" : snapshot.trend < 0 ? "text-rose-200" : "text-white/60";

  return (
    <div className={`relative z-0 overflow-hidden rounded-3xl bg-gradient-to-br ${cfg.gradient} p-6 sm:p-8 shadow-xl w-full`}>
      {/* Decorative circles */}
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/5" />
      <div className="absolute -left-4 -bottom-4 h-24 w-24 rounded-full bg-white/5" />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur-sm shadow-inner">
            {cfg.emoji}
          </div>
          <div>
            <p className={`text-sm font-medium ${cfg.text} opacity-80`}>Emotional State</p>
            <h2 className={`text-2xl sm:text-3xl font-bold tracking-tight ${cfg.text}`}>
              {snapshot.label.replace(/_/g, " ")}
            </h2>
            <div className="flex items-center gap-3 mt-2">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${RISK_BADGE[snapshot.risk]}`}>
                {snapshot.risk === "CRITICAL" && <ShieldAlert className="size-3" />}
                {snapshot.risk}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${trendColor}`}>
                <TrendIcon className="size-3.5" />
                {snapshot.trend > 0 ? "+" : ""}{snapshot.trend} pts
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8">
          {/* Score circle */}
          <div className="relative flex h-20 w-20 items-center justify-center">
            <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none" stroke="white" strokeWidth="3"
                strokeDasharray={`${snapshot.score} ${100 - snapshot.score}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <span className="absolute text-2xl font-bold text-white">{snapshot.score}</span>
          </div>

          {/* Confidence */}
          <div className="text-right">
            <p className="text-xs text-white/60 font-medium">Prediction Confidence</p>
            <div className="flex items-center justify-end gap-1.5">
              <div className="w-16 h-1.5 bg-white/20 rounded-full overflow-hidden mt-1">
                <div 
                  className="h-full bg-white transition-all duration-1000" 
                  style={{ width: `${snapshot.confidence}%` }}
                />
              </div>
              <p className="text-lg font-bold text-white leading-none">{snapshot.confidence}%</p>
            </div>
            <p className="text-[10px] text-white/50 mt-1">
              Based on {snapshot.trend !== 0 ? "historical trends" : "current signals"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
