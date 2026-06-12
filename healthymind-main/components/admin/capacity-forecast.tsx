"use client";

import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { TrendingUp } from "lucide-react";

const data = [
  { month: "Aug", cases: 210, capacity: 300 },
  { month: "Sep", cases: 240, capacity: 300 },
  { month: "Oct", cases: 285, capacity: 300 },
  { month: "Nov", cases: 310, capacity: 300 },
  { month: "Dec", cases: 335, capacity: 300 },
];

export function CapacityForecast() {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="size-5 text-indigo-500" />
        <h3 className="font-semibold text-slate-900">Counselor Capacity Forecast</h3>
      </div>
      <p className="text-xs text-slate-500 mb-4">Predictive model showing when clinical demand will exceed current staff capacity.</p>
      
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              labelStyle={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}
            />
            <ReferenceLine y={300} label={{ position: 'top', value: 'Max Safe Capacity', fill: '#ef4444', fontSize: 10 }} stroke="#ef4444" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="cases" name="Projected Cases" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: "#6366f1" }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 p-3 bg-amber-50 text-amber-800 rounded-xl text-sm border border-amber-100 flex items-start gap-2">
        <span className="font-semibold mt-0.5">Alert:</span> 
        <span>Capacity breach predicted by mid-November. Recommend opening 1 new FTE position.</span>
      </div>
    </Card>
  );
}
