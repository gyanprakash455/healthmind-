"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const data = [
  { week: "Week 1", 'Stress Level': 8, 'Coping Tools Used': 2 },
  { week: "Week 2", 'Stress Level': 7, 'Coping Tools Used': 4 },
  { week: "Week 3", 'Stress Level': 9, 'Coping Tools Used': 3 }, // Midterms
  { week: "Week 4", 'Stress Level': 6, 'Coping Tools Used': 6 },
  { week: "Week 5", 'Stress Level': 5, 'Coping Tools Used': 8 },
];

import { ClientOnly } from "@/components/ui/client-only";

export function StudentStressLine() {
  return (
    <div className="h-[250px] w-full">
      <ClientOnly fallback={<div className="w-full h-full animate-pulse bg-slate-50 rounded-md"></div>}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
            <XAxis 
              dataKey="week" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted)", fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              yAxisId="left"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted)" }}
              domain={[0, 10]}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "var(--muted)" }}
              domain={[0, 10]}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
              itemStyle={{ fontSize: '13px', fontWeight: 500 }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 500 }} />
            <Line yAxisId="left" type="monotone" dataKey="Stress Level" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
            <Line yAxisId="right" type="monotone" dataKey="Coping Tools Used" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </ClientOnly>
    </div>
  );
}
