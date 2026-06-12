"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export function SmartNudge() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div>
        <h4 className="flex items-center gap-2 text-sm font-semibold text-indigo-900 mb-1">
          <Sparkles className="size-4 text-indigo-500" />
          Smart Nudge
        </h4>
        <p className="text-xs leading-relaxed text-indigo-800/80 max-w-2xl">
          Based on your recent check-ins, it looks like academic stress is piling up. Taking 5 minutes to write down your immediate blockers can significantly reduce cognitive load.
        </p>
      </div>
      <Link href="/journal" className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-full transition-colors shadow-sm">
        Start Journaling <ArrowRight className="size-3" />
      </Link>
    </motion.div>
  );
}
