"use client";

import { Bar, ComposedChart, Line, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Area } from "recharts";

const data = [
  { month: "Aug", 'GAD-7 (Anxiety)': 7.2, 'PHQ-9 (Depression)': 8.1, 'Campus Sentiment': 7.8, activeStudents: 3100 },
  { month: "Sep", 'GAD-7 (Anxiety)': 8.5, 'PHQ-9 (Depression)': 9.2, 'Campus Sentiment': 7.2, activeStudents: 3800 },
  { month: "Oct", 'GAD-7 (Anxiety)': 11.4, 'PHQ-9 (Depression)': 12.5, 'Campus Sentiment': 6.1, activeStudents: 4100 }, // Midterms
  { month: "Nov", 'GAD-7 (Anxiety)': 9.8, 'PHQ-9 (Depression)': 10.6, 'Campus Sentiment': 6.5, activeStudents: 4150 },
  { month: "Dec", 'GAD-7 (Anxiety)': 13.2, 'PHQ-9 (Depression)': 14.1, 'Campus Sentiment': 5.8, activeStudents: 4200 }, // Finals
  { month: "Jan", 'GAD-7 (Anxiety)': 6.8, 'PHQ-9 (Depression)': 7.4, 'Campus Sentiment': 8.2, activeStudents: 4281 },
];

export function PopulationChart() {
  return (
    <div className="h-[350px] w-full mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="sentimentFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(27,30,26,0.1)" />
          
          <XAxis 
            dataKey="month" 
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
            domain={[0, 20]}
            label={{ value: 'Clinical Score (0-27)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: 'var(--muted)', fontSize: 12 } }}
          />
          
          <YAxis 
            yAxisId="right"
            orientation="right"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            domain={[0, 10]}
            label={{ value: 'Sentiment (1-10)', angle: 90, position: 'insideRight', style: { textAnchor: 'middle', fill: 'var(--muted)', fontSize: 12 } }}
          />
          
          <Tooltip 
            cursor={{ fill: "rgba(46,111,104,0.05)" }}
            contentStyle={{ borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', padding: '12px 16px' }}
            itemStyle={{ fontSize: '13px', fontWeight: 500, paddingTop: '4px' }}
            labelStyle={{ fontSize: '14px', fontWeight: 600, color: 'var(--foreground)', marginBottom: '8px' }}
          />
          
          <Legend 
            wrapperStyle={{ paddingTop: '20px', fontSize: '13px', fontWeight: 500 }} 
            iconType="circle"
          />
          
          <Area yAxisId="right" type="monotone" dataKey="Campus Sentiment" fill="url(#sentimentFill)" stroke="none" />
          
          <Bar yAxisId="left" dataKey="GAD-7 (Anxiety)" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
          <Bar yAxisId="left" dataKey="PHQ-9 (Depression)" fill="#2e6f68" radius={[4, 4, 0, 0]} barSize={20} />
          
          <Line 
            yAxisId="right" 
            type="monotone" 
            dataKey="Campus Sentiment" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#fff" }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
