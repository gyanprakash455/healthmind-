"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export interface MetricConfig {
  key: string;
  name: string;
  color: string;
  min: number;
  max: number;
}

interface DynamicLiveBarProps {
  metrics: MetricConfig[];
  title?: string;
  description?: string;
  updateIntervalMs?: number;
}

const generateInitialData = (metrics: MetricConfig[]) => {
  const data = [];
  const now = new Date();
  for (let i = 9; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 2000);
    const point: any = { time: time.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }) };
    metrics.forEach((m) => {
      point[m.key] = Math.floor(Math.random() * (m.max - m.min + 1)) + m.min;
    });
    data.push(point);
  }
  return data;
};

export function DynamicLiveBar({
  metrics,
  title,
  description,
  updateIntervalMs = 3000,
}: DynamicLiveBarProps) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    setData(generateInitialData(metrics));
  }, [metrics]);

  if (data.length === 0) return null;

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="text-base font-semibold sm:text-lg lg:text-xl">{title}</h3>}
          {description && <p className="text-sm text-[var(--muted)]">{description}</p>}
        </div>
      )}
      <div className="min-h-[180px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--muted)" }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--muted)" }} />
            <Tooltip
              contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", padding: "8px" }}
              itemStyle={{ fontSize: "12px", fontWeight: 500 }}
              labelStyle={{ fontSize: "12px", color: "var(--muted)", marginBottom: "4px" }}
              cursor={{ fill: "var(--muted)", opacity: 0.1 }}
            />
            {metrics.map((m) => (
              <Bar
                key={m.key}
                dataKey={m.key}
                name={m.name}
                fill={m.color}
                radius={[4, 4, 0, 0]}
                isAnimationActive={true}
                animationDuration={updateIntervalMs}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
