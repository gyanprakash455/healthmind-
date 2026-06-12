"use client";

import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export interface MetricConfig {
  key: string;
  name: string;
  color: string;
  min: number;
  max: number;
}

interface DynamicLiveChartProps {
  metrics: [MetricConfig, MetricConfig, MetricConfig];
  title?: string;
  description?: string;
  updateIntervalMs?: number;
}

// Generate an initial 10-point dataset
const generateInitialData = (metrics: [MetricConfig, MetricConfig, MetricConfig]) => {
  const data = [];
  const now = new Date();
  for (let i = 9; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 2000);
    const point: any = { time: time.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }) };
    metrics.forEach((m) => {
      // random start point
      point[m.key] = Math.floor(Math.random() * (m.max - m.min + 1)) + m.min;
    });
    data.push(point);
  }
  return data;
};

export function DynamicLiveChart({
  metrics,
  title,
  description,
  updateIntervalMs = 2000,
}: DynamicLiveChartProps) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    setData(generateInitialData(metrics));
  }, [metrics]);

  if (data.length === 0) return null;

  return (
    <div className="w-full min-w-0">
      {(title || description) && (
        <div className="mb-4">
          {title && <h3 className="text-base font-semibold sm:text-lg lg:text-xl">{title}</h3>}
          {description && <p className="text-sm text-[var(--muted)]">{description}</p>}
        </div>
      )}
      <div className="h-[220px] w-full sm:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted)", fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted)" }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid var(--border)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                padding: "8px 12px",
              }}
              itemStyle={{ fontSize: "13px", fontWeight: 500 }}
            />
            <Legend wrapperStyle={{ paddingTop: "10px", fontSize: "12px", fontWeight: 500 }} />
            
            {metrics.map((m) => (
              <Line
                key={m.key}
                type="monotone"
                dataKey={m.key}
                name={m.name}
                stroke={m.color}
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                isAnimationActive={true}
                animationDuration={updateIntervalMs}
                animationEasing="linear"
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
