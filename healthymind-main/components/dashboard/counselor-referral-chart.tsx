"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const data = [
  { metric: "Psychiatry", 'Successful Connection': 85, 'Pending': 10, 'No Show': 5 },
  { metric: "Dietitian", 'Successful Connection': 60, 'Pending': 25, 'No Show': 15 },
  { metric: "Group Tx", 'Successful Connection': 92, 'Pending': 5, 'No Show': 3 },
  { metric: "Off-Campus", 'Successful Connection': 45, 'Pending': 35, 'No Show': 20 },
];

export function CounselorReferralChart() {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart layout="vertical" data={data} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(27,30,26,0.1)" />
          <XAxis 
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
          />
          <YAxis 
            dataKey="metric"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--foreground)", fontWeight: 500 }}
            width={80}
          />
          <Tooltip 
            cursor={{ fill: "rgba(46,111,104,0.05)" }}
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '12px', fontWeight: 500 }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 500 }} />
          <Bar dataKey="Successful Connection" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Pending" stackId="a" fill="#f59e0b" />
          <Bar dataKey="No Show" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
