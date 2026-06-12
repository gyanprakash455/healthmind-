"use client";

import { useEffect, useState } from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

interface Recommendation {
  id: string;
  title: string;
  description: string;
  exercise_type: string;
  duration_minutes: number;
  difficulty: string;
}

interface WellnessRecsProps {
  recommendations?: Recommendation[];
}

export function WellnessRecs({ recommendations }: WellnessRecsProps) {
  const [recs, setRecs] = useState<Recommendation[]>(recommendations || []);
  const [loading, setLoading] = useState(!recommendations);
  const [error, setError] = useState("");

  useEffect(() => {
    if (recommendations) {
      setRecs(recommendations.slice(0, 3));
      setLoading(false);
      return;
    }

    fetch("/api/wellness/recommendations")
      .then(r => r.json())
      .then(d => {
        if (d.ok) setRecs(d.data?.slice(0, 3) ?? []);
        else setError("Could not load recommendations.");
      })
      .catch(() => setError("Could not load recommendations."))
      .finally(() => setLoading(false));
  }, [recommendations]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !recs.length) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
        <Sparkles className="size-6 mx-auto mb-2 opacity-40" />
        No personalized recommendations available yet. Log your mood to get started!
      </div>
    );
  }

  const typeEmoji: Record<string, string> = {
    breathing: "🌬️", meditation: "🧘", journaling: "📝",
    exercise: "🏃", grounding: "🌱", default: "✨",
  };

  return (
    <div className="space-y-3">
      {recs.map(rec => (
        <div
          key={rec.id}
          className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-white/70 p-4 hover:bg-white/90 transition-colors cursor-pointer group"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/30 text-lg">
            {typeEmoji[rec.exercise_type] ?? typeEmoji.default}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-[var(--foreground)] truncate">{rec.title}</p>
            <p className="text-xs text-[var(--muted)] line-clamp-1">{rec.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-medium text-[var(--muted)]">{rec.duration_minutes}m</span>
            <ArrowRight className="size-4 text-[var(--muted)] group-hover:text-[var(--brand)] transition-colors" />
          </div>
        </div>
      ))}
    </div>
  );
}
