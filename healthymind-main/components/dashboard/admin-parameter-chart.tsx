"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from "recharts";

const data = [
  { resourceInvestment: 1000, engagementRate: 15, impact: 200 },
  { resourceInvestment: 2000, engagementRate: 25, impact: 350 },
  { resourceInvestment: 3000, engagementRate: 32, impact: 500 },
  { resourceInvestment: 4000, engagementRate: 48, impact: 700 },
  { resourceInvestment: 5000, engagementRate: 55, impact: 850 },
  { resourceInvestment: 6000, engagementRate: 68, impact: 1000 },
  { resourceInvestment: 8000, engagementRate: 75, impact: 1200 },
  { resourceInvestment: 10000, engagementRate: 82, impact: 1500 },
];

export function AdminParameterChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,30,26,0.1)" />
          <XAxis 
            type="number" 
            dataKey="resourceInvestment" 
            name="Resource Investment" 
            unit="$" 
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            label={{ value: "Budget Allocation ($)", position: "bottom", offset: 0, style: { fontSize: 12, fill: "var(--foreground)", fontWeight: 500 } }}
          />
          <YAxis 
            type="number" 
            dataKey="engagementRate" 
            name="Engagement Rate" 
            unit="%"
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            label={{ value: "Platform Engagement (%)", angle: -90, position: "left", style: { fontSize: 12, fill: "var(--foreground)", fontWeight: 500 } }}
          />
          <ZAxis type="number" dataKey="impact" range={[60, 600]} name="Clinical Impact Score" />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }} 
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
            itemStyle={{ fontSize: '13px', fontWeight: 500 }}
          />
          <Scatter name="ROI Correlation" data={data} fill="#3b82f6" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
