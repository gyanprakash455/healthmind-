"use client";

import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export interface MetricConfig {
  key: string;
  name: string;
  color: string;
  min: number;
  max: number;
}

interface DynamicLiveAreaProps {
  metrics: MetricConfig[];
  title?: string;
  description?: string;
  updateIntervalMs?: number;
}

// Generate an initial 10-point dataset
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

export function DynamicLiveArea({
  metrics,
  title,
  description,
  updateIntervalMs = 2000,
}: DynamicLiveAreaProps) {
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
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              {metrics.map((m) => (
                <linearGradient key={m.key} id={`color${m.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={m.color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={m.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--muted)" }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--muted)" }} />
            <Tooltip
              contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", padding: "8px" }}
              itemStyle={{ fontSize: "12px", fontWeight: 500 }}
              labelStyle={{ fontSize: "12px", color: "var(--muted)", marginBottom: "4px" }}
            />
            {metrics.map((m) => (
              <Area
                key={m.key}
                type="monotone"
                dataKey={m.key}
                name={m.name}
                stroke={m.color}
                fillOpacity={1}
                fill={`url(#color${m.key})`}
                strokeWidth={2}
                isAnimationActive={true}
                animationDuration={updateIntervalMs}
                animationEasing="linear"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
