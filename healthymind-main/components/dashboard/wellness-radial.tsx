"use client";

import { useMemo } from "react";

interface Props {
  score: number;
  label: string;
}

export function WellnessRadial({ score, label }: Props) {
  const circumference = 2 * Math.PI * 54;
  const offset = useMemo(() => circumference - (score / 100) * circumference, [score, circumference]);

  const color =
    score >= 72 ? "#10b981" :
    score >= 58 ? "#3b82f6" :
    score >= 42 ? "#f59e0b" :
    "#ef4444";

  return (
    <div className="flex flex-col items-center justify-center p-6 rounded-2xl border border-[var(--border)] bg-white/80">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
          <circle cx="60" cy="60" r="54" fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-[10px] text-[var(--muted)] font-medium mt-0.5">/ 100</span>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">Wellness Score</p>
      <p className="text-xs text-[var(--muted)]">{label.replace(/_/g, " ")}</p>
    </div>
  );
}
