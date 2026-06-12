"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const data = [
  { day: "Mon", steps: 4200 },
  { day: "Tue", steps: 8500 },
  { day: "Wed", steps: 11200 },
  { day: "Thu", steps: 9000 },
  { day: "Fri", steps: 6000 },
  { day: "Sat", steps: 12500 },
  { day: "Sun", steps: 7200 },
];

export function StudentStepsBar() {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
          <XAxis 
            dataKey="day" 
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
            cursor={{ fill: "rgba(46,111,104,0.05)" }}
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '13px', fontWeight: 600, color: '#10b981' }}
            formatter={(value) => [`${value} steps`, "Actual"]}
          />
          <ReferenceLine y={10000} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'top', value: 'Goal (10k)', fill: '#f59e0b', fontSize: 10 }} />
          <Bar dataKey="steps" fill="#10b981" radius={[4, 4, 0, 0]} barSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
