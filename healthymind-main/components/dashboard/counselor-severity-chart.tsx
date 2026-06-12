"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const data = [
  { name: "Minimal Risk", value: 45, color: "#10b981" },
  { name: "Moderate Risk", value: 30, color: "#f59e0b" },
  { name: "Severe Risk", value: 15, color: "#ef4444" },
  { name: "Critical Alert", value: 5, color: "#7f1d1d" },
];

export function CounselorSeverityChart() {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip 
            cursor={{ fill: "rgba(46,111,104,0.05)" }}
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '12px', fontWeight: 500 }}
          />
          <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '10px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
