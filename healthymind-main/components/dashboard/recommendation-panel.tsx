"use client";

import { Wind, CalendarCheck, BookOpen, Target, Droplets, Zap } from "lucide-react";

import type { CopingRecommendation } from "@/lib/emotion/nudges";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface Props {
  recommendations?: CopingRecommendation[];
  actions?: string[]; // Legacy fallback
}

const ACTION_ICONS: Record<string, typeof Wind> = {
  breathing: Wind,
  professional: CalendarCheck,
  cognitive: BookOpen,
  movement: Target,
  rest: Droplets,
  social: Zap,
};

export function RecommendationPanel({ recommendations, actions }: Props) {
  const { success } = useToast();
  const [starting, setStarting] = useState<string | null>(null);

  const handleStart = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setStarting(id);
    setTimeout(() => {
      success("Activity started.");
      setStarting(null);
    }, 800);
  };

  const items = recommendations || actions?.map(a => ({ id: a, title: a, category: "cognitive", description: "", urgency: "low", duration: "" })) || [];
  if (!items.length) return null;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white/80 p-5 backdrop-blur-sm shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Smart Recommendations</h3>
        <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--brand)]/60">AI Guided</span>
      </div>
      <div className="grid gap-2 flex-1 overflow-y-auto pr-1">
        {items.map((item, i) => {
          const Icon = ACTION_ICONS[item.category as any] || Zap;
          const isHigh = item.urgency === "high" || item.urgency === "critical";
          
          return (
            <div
              key={i}
              className={`flex flex-col gap-1.5 rounded-xl border p-3 transition-all cursor-pointer group ${
                isHigh 
                  ? "bg-rose-50 border-rose-100 hover:bg-rose-100" 
                  : "bg-slate-50 border-slate-100 hover:bg-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isHigh ? "bg-rose-500 text-white" : "bg-[var(--brand)]/10 text-[var(--brand)] group-hover:bg-[var(--brand)]/20"
                }`}>
                  <Icon className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[var(--foreground)] truncate">{item.title}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">{item.duration}</span>
                    {isHigh && <span className="w-1 h-1 rounded-full bg-rose-400 animate-pulse" />}
                  </div>
                </div>
              </div>
              {item.description && (
                <p className="text-xs text-slate-500 leading-snug line-clamp-2 pl-11">
                  {item.description}
                </p>
              )}
              <div className="pl-11 mt-1">
                <Button 
                  size="sm" 
                  variant={isHigh ? "default" : "outline"} 
                  className={`h-7 text-xs px-3 rounded-full ${isHigh ? 'bg-rose-600 hover:bg-rose-700' : ''}`}
                  onClick={(e) => handleStart(e, item.title)}
                  disabled={starting === item.title}
                >
                  {starting === item.title ? <Loader2 className="size-3 animate-spin mr-1" /> : null}
                  Start Now
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
