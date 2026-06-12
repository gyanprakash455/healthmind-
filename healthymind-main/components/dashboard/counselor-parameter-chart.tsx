"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from "recharts";

const data = [
  { sessionsCount: 1, severityDrop: 1, volume: 50 },
  { sessionsCount: 2, severityDrop: 3, volume: 100 },
  { sessionsCount: 3, severityDrop: 5, volume: 150 },
  { sessionsCount: 4, severityDrop: 6, volume: 200 },
  { sessionsCount: 5, severityDrop: 8, volume: 120 },
  { sessionsCount: 6, severityDrop: 9, volume: 80 },
  { sessionsCount: 8, severityDrop: 11, volume: 40 },
  { sessionsCount: 10, severityDrop: 12, volume: 20 },
];

export function CounselorParameterChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,30,26,0.1)" />
          <XAxis 
            type="number" 
            dataKey="sessionsCount" 
            name="Session Count" 
            domain={[0, 12]}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            label={{ value: "Number of Counseling Sessions", position: "bottom", offset: 0, style: { fontSize: 12, fill: "var(--foreground)", fontWeight: 500 } }}
          />
          <YAxis 
            type="number" 
            dataKey="severityDrop" 
            name="Score Improvement" 
            domain={[0, 15]}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            label={{ value: "PHQ-9 Points Reduced", angle: -90, position: "left", style: { fontSize: 12, fill: "var(--foreground)", fontWeight: 500 } }}
          />
          <ZAxis type="number" dataKey="volume" range={[60, 400]} name="Patient Volume" />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }} 
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
            itemStyle={{ fontSize: '13px', fontWeight: 500 }}
          />
          <Scatter name="Efficacy Correlation" data={data} fill="#f59e0b" />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
