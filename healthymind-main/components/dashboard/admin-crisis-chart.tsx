"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const data = [
  { month: "Aug", 'Resolved On-Campus': 4, 'External Transfer': 1, 'Active Monitoring': 0 },
  { month: "Sep", 'Resolved On-Campus': 6, 'External Transfer': 2, 'Active Monitoring': 1 },
  { month: "Oct", 'Resolved On-Campus': 12, 'External Transfer': 4, 'Active Monitoring': 3 },
  { month: "Nov", 'Resolved On-Campus': 8, 'External Transfer': 3, 'Active Monitoring': 2 },
  { month: "Dec", 'Resolved On-Campus': 15, 'External Transfer': 5, 'Active Monitoring': 4 },
];

export function AdminCrisisChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
          <XAxis 
            dataKey="month" 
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
            itemStyle={{ fontSize: '12px', fontWeight: 500 }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '13px', fontWeight: 500 }} />
          <Bar dataKey="Resolved On-Campus" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
          <Bar dataKey="External Transfer" stackId="a" fill="#f59e0b" />
          <Bar dataKey="Active Monitoring" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
