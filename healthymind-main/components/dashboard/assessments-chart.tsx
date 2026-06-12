"use client";

import { Line, AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, ComposedChart } from "recharts";

const data = [
  { week: "Oct 1", 'PHQ-9 (Depression)': 15.2, 'GAD-7 (Anxiety)': 12.1 },
  { week: "Oct 8", 'PHQ-9 (Depression)': 14.8, 'GAD-7 (Anxiety)': 11.5 },
  { week: "Oct 15", 'PHQ-9 (Depression)': 13.5, 'GAD-7 (Anxiety)': 12.8 },
  { week: "Oct 22", 'PHQ-9 (Depression)': 12.1, 'GAD-7 (Anxiety)': 10.4 },
  { week: "Oct 29", 'PHQ-9 (Depression)': 11.4, 'GAD-7 (Anxiety)': 9.8 }, // Current
];

export function AssessmentsChart() {
  return (
    <div className="h-[220px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="phq9Fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2e6f68" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#2e6f68" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gad7Fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
          
          <XAxis 
            dataKey="week" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "var(--muted)", fontWeight: 500 }}
            dy={10}
          />
          
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            domain={[0, 20]}
            ticks={[0, 5, 10, 15, 20]}
          />
          
          <Tooltip 
            cursor={{ stroke: "rgba(46,111,104,0.1)", strokeWidth: 2, fill: "transparent" }}
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '2px' }}
            labelStyle={{ fontSize: '12px', fontWeight: 600, color: 'var(--foreground)', marginBottom: '4px' }}
          />
          
          <Legend 
            wrapperStyle={{ paddingTop: '10px', fontSize: '12px', fontWeight: 500 }} 
            iconType="circle"
          />
          
          <Area 
            type="monotone" 
            dataKey="PHQ-9 (Depression)" 
            stroke="#2e6f68" 
            fill="url(#phq9Fill)"
            strokeWidth={3} 
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
          
          <Area 
            type="monotone" 
            dataKey="GAD-7 (Anxiety)" 
            stroke="#f59e0b" 
            fill="url(#gad7Fill)"
            strokeWidth={3} 
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
