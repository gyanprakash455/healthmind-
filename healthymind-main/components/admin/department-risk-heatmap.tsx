"use client";

import { Card } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

const data = [
  { name: "CS", risk: 82 },
  { name: "Business", risk: 45 },
  { name: "Mech Eng", risk: 68 },
  { name: "Medicine", risk: 89 },
  { name: "Arts", risk: 32 },
  { name: "Law", risk: 55 },
];

export function DepartmentRiskHeatmap() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold">Department Risk Heatmap</h3>
          <p className="text-xs text-[var(--muted)]">Aggregated risk signals by faculty.</p>
        </div>
      </div>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}
            />
            <Bar dataKey="risk" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.risk > 75 ? "#ef4444" : entry.risk > 50 ? "#f59e0b" : "#10b981"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
