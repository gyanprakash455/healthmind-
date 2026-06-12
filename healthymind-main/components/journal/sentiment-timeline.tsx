"use client";

import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { date: "Mon", sentiment: 40 },
  { date: "Tue", sentiment: 60 },
  { date: "Wed", sentiment: 55 },
  { date: "Thu", sentiment: 80 },
  { date: "Fri", sentiment: 75 },
  { date: "Sat", sentiment: 90 },
  { date: "Sun", sentiment: 85 },
];

export function SentimentTimeline() {
  return (
    <div className="h-[120px] w-full mt-4">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Weekly Sentiment Trend</p>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="date" hide />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            labelStyle={{ color: '#64748b', fontSize: '12px' }}
          />
          <Line 
            type="monotone" 
            dataKey="sentiment" 
            stroke="#10b981" 
            strokeWidth={3}
            dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
