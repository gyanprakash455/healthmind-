"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Calendar } from "lucide-react";

interface HeatmapCell {
  date: string;
  score: number;
  intensity: number;
}

export function EmotionHeatmap() {
  const [cells, setCells] = useState<HeatmapCell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/emotion/snapshot")
      .then(r => r.json())
      .then(d => {
        if (d.ok && d.analytics?.timeline) {
          // Map timeline to intensity
          const mapped = d.analytics.timeline.map((t: any) => ({
            date: t.date,
            score: t.score,
            intensity: Math.min(4, Math.max(0, Math.round((t.score / 100) * 4)))
          }));
          setCells(mapped);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-48 bg-slate-100 animate-pulse rounded-2xl" />;
  if (!cells.length) return null;

  return (
    <Card className="p-5 border shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="size-4 text-slate-500" />
        <h3 className="text-sm font-semibold text-slate-900">Monthly Wellness Heatmap</h3>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {cells.slice(-28).map((cell, i) => (
          <div
            key={i}
            className={`size-6 rounded-md transition-all cursor-pointer hover:scale-110 ${
              cell.intensity === 4 ? "bg-emerald-500" :
              cell.intensity === 3 ? "bg-emerald-300" :
              cell.intensity === 2 ? "bg-amber-300" :
              cell.intensity === 1 ? "bg-rose-300" : "bg-rose-500"
            }`}
            title={`${cell.date}: Score ${cell.score}`}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        <span>Acuity: High</span>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className={`size-2 rounded-sm ${
              i === 4 ? "bg-emerald-500" : i === 3 ? "bg-emerald-300" : i === 2 ? "bg-amber-300" : i === 1 ? "bg-rose-300" : "bg-rose-500"
            }`} />
          ))}
        </div>
        <span>Thriving</span>
      </div>
    </Card>
  );
}
