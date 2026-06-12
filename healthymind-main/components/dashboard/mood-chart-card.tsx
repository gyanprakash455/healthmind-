"use client";

import { ComposedChart, Area, Line, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine, ReferenceArea } from "recharts";

import { Card } from "@/components/ui/card";
import type { MoodEntry } from "@/types";

import { ClientOnly } from "@/components/ui/client-only";

export function MoodChartCard({ entries }: { entries: MoodEntry[] }) {
  // Process data for a professional timeline view
  const data = entries
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((entry) => ({ 
      date: entry.created_at.slice(5, 10), // MM-DD
      mood: entry.mood,
      // Calculate a strict clinical baseline (example static for UI, usually a moving avg)
      baseline: 6.5
    }));

  return (
    <Card className="p-0 overflow-hidden border border-[var(--border)] rounded-xl bg-white">
      
      {/* Professional Header Section */}
      <div className="px-6 py-5 border-b border-[var(--border)] bg-slate-50/50 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Clinical Mood Analytics</h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Longitudinal tracking against clinical baselines</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-slate-600">
            <div className="h-1.5 w-4 rounded-sm bg-[#0f172a]"></div> Reported Score
          </span>
          <span className="flex items-center gap-1.5 text-slate-600">
            <div className="h-1.5 w-4 rounded-sm border-t-2 border-dashed border-slate-400"></div> Clinical Baseline
          </span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="h-[260px] w-full">
          <ClientOnly fallback={<div className="w-full h-full animate-pulse bg-slate-50 rounded-md"></div>}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f172a" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#0f172a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                
                {/* Strict, high-contrast grid */}
                <CartesianGrid stroke="#e2e8f0" vertical={true} horizontal={true} strokeDasharray="3 3" />
                
                {/* Normal/Optimal Clinical Zone */}
                <ReferenceArea y1={6} y2={10} fill="#f8fafc" fillOpacity={1} strokeOpacity={0} />
                
                <XAxis 
                  dataKey="date" 
                  axisLine={{ stroke: '#cbd5e1' }} 
                  tickLine={{ stroke: '#cbd5e1' }} 
                  tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }} 
                  dy={10} 
                />
                <YAxis 
                  domain={[0, 10]} 
                  axisLine={{ stroke: '#cbd5e1' }} 
                  tickLine={{ stroke: '#cbd5e1' }} 
                  tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }} 
                  ticks={[0, 2, 4, 6, 8, 10]}
                />
                
                {/* Enterprise Tooltip */}
                <Tooltip 
                  cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ 
                    borderRadius: '6px', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03)', 
                    padding: '10px 14px',
                    backgroundColor: '#ffffff'
                  }}
                  itemStyle={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}
                  labelStyle={{ color: '#64748b', fontSize: '11px', marginBottom: '6px', fontWeight: 500, textTransform: 'uppercase' }}
                  formatter={(value: number, name: string) => [value.toFixed(1), name === 'mood' ? 'Reported Score' : 'Baseline']}
                />
                
                {/* The Baseline Reference Line */}
                <Line 
                  type="stepAfter" 
                  dataKey="baseline" 
                  stroke="#94a3b8" 
                  strokeWidth={1.5} 
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={false}
                />

                {/* The Data Area */}
                <Area 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="none" 
                  fill="url(#areaGradient)" 
                />
                
                {/* The Primary Data Line */}
                <Line 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#0f172a" 
                  strokeWidth={2} 
                  dot={{ r: 3, fill: "#ffffff", strokeWidth: 2, stroke: "#0f172a" }} 
                  activeDot={{ r: 5, strokeWidth: 0, fill: "#0f172a" }} 
                />
              </ComposedChart>
            </ResponsiveContainer>
          </ClientOnly>
        </div>
      </div>
    </Card>
  );
}
