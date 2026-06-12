"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, ReferenceArea, Cell } from "recharts";

const data = [
  { sleepHours: 4, moodScore: 2, energy: 100 },
  { sleepHours: 5, moodScore: 3, energy: 150 },
  { sleepHours: 5.5, moodScore: 5, energy: 200 },
  { sleepHours: 6, moodScore: 4, energy: 250 },
  { sleepHours: 6.5, moodScore: 6, energy: 300 },
  { sleepHours: 7, moodScore: 7, energy: 400 },
  { sleepHours: 7.5, moodScore: 8, energy: 500 },
  { sleepHours: 8, moodScore: 9, energy: 600 },
  { sleepHours: 8.5, moodScore: 8, energy: 550 },
  { sleepHours: 9, moodScore: 7, energy: 400 },
].map(d => ({
  ...d,
  // Dynamic color based on how close they are to optimal sleep (7-8.5 hrs)
  color: (d.sleepHours >= 7 && d.sleepHours <= 8.5) ? "#10b981" : (d.sleepHours < 6) ? "#ef4444" : "#f59e0b"
}));

export function StudentParameterChart() {
  return (
    <div className="h-[320px] w-full relative">
      {/* Decorative background glow */}
      <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-[#10b981] opacity-5 blur-[60px] pointer-events-none" />
      
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="4 4" stroke="rgba(27,30,26,0.06)" vertical={false} />
          
          {/* Highlight the optimal sleep zone */}
          <ReferenceArea 
            x1={7} 
            x2={8.5} 
            fill="#10b981" 
            fillOpacity={0.05} 
            strokeOpacity={0}
          />
          
          <XAxis 
            type="number" 
            dataKey="sleepHours" 
            name="Sleep Duration" 
            unit="h" 
            domain={[3, 10]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--muted)", fontWeight: 500 }}
            dy={10}
            label={{ value: "Sleep Duration (Hours)", position: "bottom", offset: 0, style: { fontSize: 12, fill: "var(--muted)", fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' } }}
          />
          <YAxis 
            type="number" 
            dataKey="moodScore" 
            name="Mood Score" 
            domain={[0, 10]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "var(--muted)" }}
            dx={-10}
            label={{ value: "Mood Quality", angle: -90, position: "insideLeft", style: { fontSize: 12, fill: "var(--muted)", fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' } }}
          />
          <ZAxis type="number" dataKey="energy" range={[100, 800]} name="Energy Level" />
          
          <Tooltip 
            cursor={{ strokeDasharray: '3 3', stroke: 'var(--brand)', strokeOpacity: 0.5 }} 
            contentStyle={{ 
              borderRadius: '16px', 
              border: '1px solid rgba(255,255,255,0.8)', 
              boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)', 
              padding: '12px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(8px)'
            }}
            itemStyle={{ fontWeight: 700, fontSize: '14px', color: 'var(--foreground)' }}
            labelStyle={{ color: 'var(--muted)', fontSize: '12px', marginBottom: '4px' }}
          />
          
          <Scatter name="Correlation" data={data}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} stroke={entry.color} strokeWidth={2} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      
      {/* Absolute positioned custom legend inside the chart area */}
      <div className="absolute top-0 right-4 flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
        <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-[#ef4444]"></div> Sleep Deprived</span>
        <span className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-[#10b981]"></div> Optimal Zone</span>
      </div>
    </div>
  );
}
