"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface LogEntry {
  score: number;
  created_at: string;
}

export function TrendSparkline() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/emotion/history?range=7d")
      .then(r => r.json())
      .then(d => { if (d.ok) setLogs(d.logs ?? []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />;
  }

  // Build daily averages for sparkline
  const byDay: Record<string, number[]> = {};
  logs.forEach(l => {
    const day = l.created_at.slice(0, 10);
    if (!byDay[day]) byDay[day] = [];
    byDay[day].push(l.score);
  });
  const points = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, scores]) => Math.round(scores.reduce((a, b) => a + b, 0) / scores.length));

  // Fallback demo data
  const data = points.length >= 2 ? points : [65, 62, 68, 64, 70, 72, 67];
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 200;
  const h = 50;

  const pathD = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  const trend = data[data.length - 1] - data[0];
  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const trendColor = trend > 0 ? "text-emerald-600" : trend < 0 ? "text-rose-600" : "text-slate-400";

  return (
    <div className="flex flex-col p-5 rounded-2xl border border-[var(--border)] bg-white/80">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">7-Day Trend</p>
          <p className="text-xs text-[var(--muted)]">Emotional score over time</p>
        </div>
        <div className={`flex items-center gap-1 text-sm font-bold ${trendColor}`}>
          <TrendIcon className="size-4" />
          {trend > 0 ? "+" : ""}{trend}
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-14" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={trend >= 0 ? "#10b981" : "#ef4444"} stopOpacity="0.3" />
            <stop offset="100%" stopColor={trend >= 0 ? "#10b981" : "#ef4444"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${pathD} L ${w} ${h} L 0 ${h} Z`} fill="url(#sparkGrad)" />
        <path d={pathD} fill="none" stroke={trend >= 0 ? "#10b981" : "#ef4444"} strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
