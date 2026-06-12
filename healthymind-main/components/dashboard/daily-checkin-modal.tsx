"use client";

import { useState } from "react";
import { X, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { EmotionSnapshot } from "@/lib/domain/types/emotion";

interface Props {
  onComplete: (snapshot: EmotionSnapshot) => void;
  onDismiss: () => void;
}

const SLIDERS = [
  { key: "mood", label: "Mood", emoji: "😊" },
  { key: "stress", label: "Stress", emoji: "😰" },
  { key: "motivation", label: "Motivation", emoji: "🚀" },
  { key: "energy", label: "Energy", emoji: "⚡" },
  { key: "sleep", label: "Sleep Quality", emoji: "😴" },
];

function sliderColor(key: string, val: number): string {
  if (key === "stress") return val > 70 ? "#ef4444" : val > 40 ? "#f59e0b" : "#10b981";
  return val > 70 ? "#10b981" : val > 40 ? "#3b82f6" : "#f59e0b";
}

export function DailyCheckinModal({ onComplete, onDismiss }: Props) {
  const { success, error: toastError } = useToast();
  const [values, setValues] = useState<Record<string, number>>({ mood: 50, stress: 30, motivation: 50, energy: 50, sleep: 60 });
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const AVAILABLE_TAGS = ["Productive", "Anxious", "Tired", "Excited", "Focused", "Stressed", "Calm", "Overwhelmed"];

  const toggleTag = (tag: string) => {
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = { ...values, tags, note };
      const res = await fetch("/api/emotion/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.ok) { success("Check-in recorded!"); onComplete(data.snapshot); }
      else toastError(data.error || "Failed");
    } catch { toastError("Network error"); } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-[99998] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 animate-in zoom-in-95 duration-300 relative">
        <button onClick={onDismiss} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X className="size-5" /></button>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600"><Sparkles className="size-5" /></div>
          <div><h2 className="text-lg font-bold text-slate-900">Daily Check-in</h2><p className="text-xs text-slate-500">How are you feeling right now?</p></div>
        </div>
        <div className="space-y-5">
          {SLIDERS.map(({ key, label, emoji }) => (
            <div key={key}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700">{emoji} {label}</label>
                <span className="text-sm font-bold tabular-nums" style={{ color: sliderColor(key, values[key]) }}>{values[key]}</span>
              </div>
              <input type="range" min={0} max={100} value={values[key]} onChange={e => setValues(p => ({ ...p, [key]: Number(e.target.value) }))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, ${sliderColor(key, values[key])} ${values[key]}%, #e2e8f0 ${values[key]}%)` }} />
            </div>
          ))}
        </div>
        
        <div className="mt-5">
          <label className="text-sm font-medium text-slate-700 block mb-2">How are you feeling?</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {AVAILABLE_TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  tags.includes(tag) 
                    ? "bg-[var(--brand)] text-white shadow-sm" 
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a private note (optional)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-[var(--brand)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)] min-h-[80px] resize-none"
          />
        </div>

        <Button onClick={handleSubmit} disabled={submitting} className="w-full mt-6 gap-2 rounded-xl">
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {submitting ? "Processing..." : "Submit Check-in"}
        </Button>
      </div>
    </div>
  );
}
