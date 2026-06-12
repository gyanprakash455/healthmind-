"use client";

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts";

const data = [
  { subject: 'Mindfulness', A: 80, fullMark: 100 },
  { subject: 'Emotion Regulation', A: 65, fullMark: 100 },
  { subject: 'Distress Tolerance', A: 45, fullMark: 100 },
  { subject: 'Interpersonal', A: 90, fullMark: 100 },
  { subject: 'Self-Care', A: 70, fullMark: 100 },
];

export function StudentSkillsRadar() {
  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(27,30,26,0.1)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--muted)", fontSize: 11, fontWeight: 500 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar name="Skill Mastery" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '8px 12px' }}
            itemStyle={{ fontSize: '13px', fontWeight: 600, color: '#8b5cf6' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
