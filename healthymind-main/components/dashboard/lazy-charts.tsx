"use client";

import dynamic from "next/dynamic";
import { Card } from "@/components/ui/card";

export const LazyMoodChartCard = dynamic(() => import("@/components/dashboard/mood-chart-card").then(m => m.MoodChartCard), { 
  ssr: false, 
  loading: () => <Card className="h-[340px] w-full animate-pulse bg-slate-50/50 rounded-xl border-dashed" /> 
});

export const LazyStudentActivityPie = dynamic(() => import("@/components/dashboard/student-activity-pie").then(m => m.StudentActivityPie), { 
  ssr: false,
  loading: () => <div className="h-[250px] w-full animate-pulse bg-slate-50/50 rounded-xl" /> 
});

export const LazyStudentStepsBar = dynamic(() => import("@/components/dashboard/student-steps-bar").then(m => m.StudentStepsBar), { 
  ssr: false,
  loading: () => <div className="h-[250px] w-full animate-pulse bg-slate-50/50 rounded-xl" /> 
});

export const LazyDynamicChartGrid = dynamic(() => import("@/components/dashboard/dynamic-chart-grid").then(m => m.DynamicChartGrid), { 
  ssr: false,
  loading: () => <Card className="h-64 animate-pulse bg-slate-50 rounded-2xl" />
});
