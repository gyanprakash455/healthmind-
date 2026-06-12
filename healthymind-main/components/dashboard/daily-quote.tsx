"use client";

import { Quote } from "lucide-react";

export function DailyQuote() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-6 border border-amber-100">
      <Quote className="absolute -top-4 -right-4 size-24 text-amber-500/10 rotate-12" />
      <div className="relative">
        <p className="text-sm font-medium italic text-amber-900/80 leading-relaxed mb-3">
          "You don't have to control your thoughts. You just have to stop letting them control you."
        </p>
        <p className="text-xs font-semibold text-amber-700/60 uppercase tracking-wider">
          — Dan Millman
        </p>
      </div>
    </div>
  );
}
