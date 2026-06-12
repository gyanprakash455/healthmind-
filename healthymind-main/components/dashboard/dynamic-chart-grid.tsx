"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { BrainCircuit } from "lucide-react";
import { DynamicLiveChart } from "./dynamic-live-chart";
import { DynamicLiveArea } from "./dynamic-live-area";
import { DynamicLiveBar } from "./dynamic-live-bar";
import { MetricConfig } from "./dynamic-live-chart";
import { FocusTimer } from "./focus-timer";

export type ChartType = "line" | "area" | "bar";

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  description?: string;
  metrics: MetricConfig[];
  intervalMs?: number;
}

interface DynamicChartGridProps {
  charts: ChartConfig[];
  title?: string;
  description?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 }
  }
};

export function DynamicChartGrid({ charts, title, description }: DynamicChartGridProps) {
  const [examMode, setExamMode] = useState(false);

  return (
    <div className="mt-4 w-full min-w-0 sm:mt-8">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:mb-6">
        {(title || description) && (
          <div>
            {title && <h2 className="text-lg sm:text-2xl font-bold text-[var(--foreground)]">{title}</h2>}
            {description && <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">{description}</p>}
          </div>
        )}
        <div className="flex items-center space-x-2 rounded-full border border-[var(--border)] bg-white px-4 py-2 shadow-sm">
          <BrainCircuit className={`size-4 ${examMode ? "text-indigo-500" : "text-gray-400"}`} />
          <Label htmlFor="exam-mode" className="text-sm font-semibold cursor-pointer">Exam Mode</Label>
          <Switch id="exam-mode" checked={examMode} onCheckedChange={setExamMode} />
        </div>
      </div>
      
      <div className="relative">
        <AnimatePresence>
          {examMode && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(8px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/40"
            >
              <div className="flex flex-col items-center justify-center gap-6">
                <div className="rounded-2xl bg-white p-6 shadow-xl border border-indigo-100 text-center max-w-sm">
                  <BrainCircuit className="size-8 text-indigo-500 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-900">Exam Mode Active</h3>
                  <p className="text-sm text-slate-600 mt-2">Live metrics and non-critical nudges are silenced to reduce cognitive load while you study.</p>
                </div>
                <FocusTimer />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div 
          className="grid min-w-0 grid-cols-1 gap-3 auto-rows-[minmax(240px,auto)] sm:gap-4 md:grid-cols-2 xl:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
        {charts.map((chart, index) => {
          // On md+, first 2 charts span 2 cols; on mobile they stack full width
          const colSpanClass = (index === 0 || index === 1)
            ? "md:col-span-2"
            : "col-span-1";

          return (
            <motion.div key={chart.id} variants={itemVariants} className={`min-w-0 ${colSpanClass}`}>
              <Card className="dashboard-widget flex h-full flex-col p-6 backdrop-blur-sm transition-all hover:shadow-lg">
                {chart.type === "line" && (
                  <DynamicLiveChart
                    title={chart.title}
                    description={chart.description}
                    metrics={chart.metrics as [MetricConfig, MetricConfig, MetricConfig]}
                    updateIntervalMs={chart.intervalMs || 2500}
                  />
                )}
                {chart.type === "area" && (
                  <DynamicLiveArea
                    title={chart.title}
                    description={chart.description}
                    metrics={chart.metrics}
                    updateIntervalMs={chart.intervalMs || 2500}
                  />
                )}
                {chart.type === "bar" && (
                  <DynamicLiveBar
                    title={chart.title}
                    description={chart.description}
                    metrics={chart.metrics}
                    updateIntervalMs={chart.intervalMs || 3000}
                  />
                )}
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
      </div>
    </div>
  );
}
