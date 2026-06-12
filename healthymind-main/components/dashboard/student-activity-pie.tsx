"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

const data = [
  { name: "Cognitive Reframing", value: 30, color: "#2e6f68" },
  { name: "Box Breathing", value: 25, color: "#3b82f6" },
  { name: "5-4-3-2-1 Grounding", value: 35, color: "#8b5cf6" },
  { name: "Muscle Relaxation", value: 10, color: "#f59e0b" },
];

export function StudentActivityPie() {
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
            formatter={(value) => [`${value}%`, "Time Spent"]}
          />
          <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '10px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
