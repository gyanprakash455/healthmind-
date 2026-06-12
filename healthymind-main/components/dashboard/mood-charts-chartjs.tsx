"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Bar, Radar, Doughnut, Line } from "react-chartjs-2";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

// Register all needed Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
  Title
);

// ─────────────────────────────────────────────────────────────────
// 1. STATIC BAR CHART – Weekly Mood Averages
// ─────────────────────────────────────────────────────────────────
export function WeeklyMoodBarChart() {
  const data = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Avg Mood Score",
        data: [6.2, 5.8, 7.1, 6.5, 8.0, 7.8, 6.9],
        backgroundColor: [
          "rgba(139,92,246,0.7)",
          "rgba(99,102,241,0.7)",
          "rgba(16,185,129,0.7)",
          "rgba(59,130,246,0.7)",
          "rgba(16,185,129,0.85)",
          "rgba(16,185,129,0.85)",
          "rgba(99,102,241,0.7)",
        ],
        borderColor: [
          "#8b5cf6", "#6366f1", "#10b981", "#3b82f6", "#10b981", "#10b981", "#6366f1",
        ],
        borderWidth: 2,
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.9)",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` Mood Score: ${ctx.raw}/10`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: "600" }, color: "#64748b" },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 10,
        grid: { color: "rgba(226,232,240,0.7)", drawTicks: false },
        ticks: { font: { size: 11 }, color: "#94a3b8", padding: 8 },
        border: { display: false },
      },
    },
  };

  return (
    <ChartCard title="Weekly Mood Averages" subtitle="Average mood score for each day of the week" badge="Static">
      <Bar data={data} options={options} />
    </ChartCard>
  );
}

// ─────────────────────────────────────────────────────────────────
// 2. STATIC RADAR CHART – Emotional Spectrum
// ─────────────────────────────────────────────────────────────────
export function EmotionalSpectrumRadar() {
  const data = {
    labels: ["Joy", "Anxiety", "Focus", "Fatigue", "Calm", "Stress"],
    datasets: [
      {
        label: "This Week",
        data: [7.2, 4.1, 6.8, 3.5, 7.0, 3.8],
        backgroundColor: "rgba(139,92,246,0.15)",
        borderColor: "#8b5cf6",
        borderWidth: 2.5,
        pointBackgroundColor: "#8b5cf6",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: "Last Week",
        data: [5.8, 5.4, 5.2, 5.0, 5.5, 5.0],
        backgroundColor: "rgba(99,102,241,0.08)",
        borderColor: "#6366f1",
        borderWidth: 1.5,
        borderDash: [5, 3],
        pointBackgroundColor: "#6366f1",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 16,
          font: { size: 12, weight: "500" },
          color: "#64748b",
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.9)",
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      r: {
        min: 0,
        max: 10,
        grid: { color: "rgba(226,232,240,0.8)" },
        angleLines: { color: "rgba(226,232,240,0.8)" },
        pointLabels: { font: { size: 12, weight: "600" }, color: "#475569" },
        ticks: { display: false, stepSize: 2 },
      },
    },
  };

  return (
    <ChartCard title="Emotional Spectrum" subtitle="Multi-dimensional emotional analysis vs. last week" badge="Static">
      <Radar data={data} options={options} />
    </ChartCard>
  );
}

// ─────────────────────────────────────────────────────────────────
// 3. STATIC DOUGHNUT CHART – Mood Distribution
// ─────────────────────────────────────────────────────────────────
export function MoodDistributionDoughnut() {
  const data = {
    labels: ["Positive (7-10)", "Neutral (5-6)", "Negative (1-4)"],
    datasets: [
      {
        data: [62, 24, 14],
        backgroundColor: [
          "rgba(16,185,129,0.85)",
          "rgba(245,158,11,0.85)",
          "rgba(239,68,68,0.85)",
        ],
        borderColor: ["#10b981", "#f59e0b", "#ef4444"],
        borderWidth: 2,
        hoverOffset: 8,
        spacing: 3,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 16,
          font: { size: 12, weight: "500" },
          color: "#64748b",
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.9)",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` ${ctx.label}: ${ctx.raw}%`,
        },
      },
    },
  };

  return (
    <ChartCard title="Mood Distribution" subtitle="Breakdown of all logs this month" badge="Static">
      <div className="flex flex-col items-center justify-center h-full relative">
        <Doughnut data={data} options={options} />
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-slate-900">62%</span>
          <span className="text-xs font-medium text-emerald-600 mt-1">Positive</span>
        </div>
      </div>
    </ChartCard>
  );
}

// ─────────────────────────────────────────────────────────────────
// 4. DYNAMIC LINE CHART – Live Intra-day Fluctuations
// ─────────────────────────────────────────────────────────────────
const generateTimeLabel = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

const generateInitialLiveData = () => {
  const labels: string[] = [];
  const mood: number[] = [];
  const stress: number[] = [];
  const now = new Date();

  for (let i = 9; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 5000);
    labels.push(t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    mood.push(Math.round(50 + Math.random() * 40));
    stress.push(Math.round(20 + Math.random() * 50));
  }
  return { labels, mood, stress };
};

export function LiveMoodLineChart() {
  const [chartData, setChartData] = useState(generateInitialLiveData);

  // Pulse every 3 seconds on real data change events
  useEffect(() => {
    const interval = setInterval(() => {
      setChartData((prev) => {
        const last = prev.mood[prev.mood.length - 1];
        const lastStress = prev.stress[prev.stress.length - 1];
        const newMood = Math.max(10, Math.min(100, last + (Math.random() - 0.5) * 12));
        const newStress = Math.max(10, Math.min(80, lastStress + (Math.random() - 0.5) * 10));

        return {
          labels: [...prev.labels.slice(-9), generateTimeLabel()],
          mood: [...prev.mood.slice(-9), Math.round(newMood)],
          stress: [...prev.stress.slice(-9), Math.round(newStress)],
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: "Mood Index",
        data: chartData.mood,
        borderColor: "#8b5cf6",
        backgroundColor: "rgba(139,92,246,0.1)",
        borderWidth: 2.5,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "#8b5cf6",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
      {
        label: "Stress Index",
        data: chartData.stress,
        borderColor: "#f43f5e",
        backgroundColor: "rgba(244,63,94,0.05)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: "#f43f5e",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: "easeInOutQuart" },
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 16,
          font: { size: 12, weight: "500" },
          color: "#64748b",
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.9)",
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => ` ${ctx.dataset.label}: ${ctx.raw}/100`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 }, color: "#94a3b8", maxRotation: 0 },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: "rgba(226,232,240,0.6)", drawTicks: false },
        ticks: { font: { size: 11 }, color: "#94a3b8", padding: 8, stepSize: 25 },
        border: { display: false },
      },
    },
  };

  return (
    <ChartCard title="Live Intra-day Fluctuations" subtitle="Real-time Mood & Stress Index — updates every 3 seconds" badge="Live" badgeColor="bg-emerald-100 text-emerald-700">
      <Line data={data} options={options} />
    </ChartCard>
  );
}

// ─────────────────────────────────────────────────────────────────
// Reusable Chart Card Wrapper
// ─────────────────────────────────────────────────────────────────
function ChartCard({
  title,
  subtitle,
  badge,
  badgeColor = "bg-slate-100 text-slate-600",
  children,
}: {
  title: string;
  subtitle: string;
  badge: string;
  badgeColor?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="p-0 overflow-hidden border border-[var(--border)] bg-white shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
        <div className="px-5 py-4 border-b border-[var(--border)] bg-slate-50/60 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${badgeColor}`}>{badge}</span>
        </div>
        <div className="p-5 flex-1 min-h-[240px]">{children}</div>
      </Card>
    </motion.div>
  );
}
