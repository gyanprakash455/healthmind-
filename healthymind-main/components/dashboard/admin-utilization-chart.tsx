"use client";

import { RadialBarChart, RadialBar, Legend, ResponsiveContainer, Tooltip } from "recharts";

const data = [
  { name: "Crisis Button", count: 120, fill: "#ef4444" },
  { name: "Therapy Referrals", count: 450, fill: "#f59e0b" },
  { name: "CBT Worksheets", count: 890, fill: "#3b82f6" },
  { name: "Mood Logging", count: 2100, fill: "#10b981" },
  { name: "Journaling", count: 3200, fill: "#2e6f68" },
];

export function AdminUtilizationChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="100%" barSize={15} data={data}>
          <RadialBar
            background
            dataKey="count"
            cornerRadius={10}
          />
          <Tooltip 
            cursor={{ fill: "rgba(46,111,104,0.05)" }}
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '13px', fontWeight: 500 }}
          />
          <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '12px', fontWeight: 500 }} />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
