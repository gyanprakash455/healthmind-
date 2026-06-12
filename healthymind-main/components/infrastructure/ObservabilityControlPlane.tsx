"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Eye, 
  Activity, 
  Zap, 
  Cpu, 
  Database, 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  History,
  ShieldCheck,
  Search,
  LayoutGrid,
  Settings,
  Waves,
  Microscope,
  Box,
  Coins
} from "lucide-react";
import { cn } from "@/lib/utils";

export function ObservabilityControlPlane() {
  return (
    <div className="space-y-8 h-full">
      {/* Infrastructure Telemetry */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Token Velocity", val: "4.2M/min", detail: "Global inference throughput", icon: <Coins /> },
          { label: "Model Latency", val: "420ms", detail: "P99 across all edge nodes", icon: <Zap /> },
          { label: "Safety Precision", val: "99.98%", detail: "Content filtering accuracy", icon: <ShieldCheck /> },
          { label: "System Uptime", val: "99.999%", detail: "Zero node failures detected", icon: <Activity /> }
        ].map((item) => (
          <Card key={item.label} className="enterprise-card p-6 border-none bg-white dark:bg-slate-900 shadow-sm flex items-center gap-6">
             <div className="size-12 rounded-xl bg-indigo-50 dark:bg-slate-950 text-indigo-600 flex items-center justify-center">
                {item.icon}
             </div>
             <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</div>
                <div className="text-xl font-black text-slate-900 dark:text-white">{item.val}</div>
                <div className="text-[10px] font-medium text-slate-500">{item.detail}</div>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Hallucination & Drift Analytics */}
        <Card className="lg:col-span-2 enterprise-card p-8 bg-white dark:bg-slate-900 border-none shadow-sm">
           <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                 <Microscope className="size-6 text-indigo-600" />
                 Inference Observability
              </h3>
              <div className="flex gap-2">
                 <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] px-3 py-1 uppercase tracking-widest">Model: Llama-3-70B</Badge>
                 <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[10px] px-3 py-1 uppercase tracking-widest">v4.2.1 Stable</Badge>
              </div>
           </div>

           <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-8">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Model Drift Tracking</h4>
                 <div className="h-[200px] w-full bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center opacity-10">
                       <Waves className="size-48 text-indigo-600 animate-pulse" />
                    </div>
                    <div className="relative z-10 text-center">
                       <TrendingUp className="size-8 text-indigo-600 mx-auto mb-2" />
                       <div className="text-xl font-black text-slate-900 dark:text-white">0.02%</div>
                       <div className="text-[8px] font-black text-slate-500 uppercase">Current Drift Score</div>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div className="flex justify-between text-[10px] font-bold">
                       <span className="text-slate-500 uppercase">Semantic Stability</span>
                       <span className="text-emerald-600">Optimal</span>
                    </div>
                    <div className="flex justify-between text-[10px] font-bold">
                       <span className="text-slate-500 uppercase">Contextual Retention</span>
                       <span className="text-indigo-600">98.4%</span>
                    </div>
                 </div>
              </div>

              <div className="space-y-8">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Hallucination Indicators</h4>
                 <div className="space-y-6">
                    {[
                      { label: "Factual Fidelity", val: 99.8 },
                      { label: "Instruction Following", val: 99.4 },
                      { label: "Source Consistency", val: 98.9 }
                    ].map(h => (
                      <div key={h.label} className="space-y-2">
                         <div className="flex justify-between text-[10px] font-black text-slate-900 dark:text-white">
                            <span>{h.label}</span>
                            <span>{h.val}%</span>
                         </div>
                         <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                            <motion.div 
                               initial={{ width: 0 }}
                               animate={{ width: `${h.val}%` }}
                               className="h-full bg-indigo-600"
                            />
                         </div>
                      </div>
                    ))}
                 </div>
                 <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-medium text-slate-500 leading-relaxed italic">
                      "Realtime safety evaluation detects and intercepts hallucinations in clinical recommendation pipelines before human handoff."
                    </p>
                 </div>
              </div>
           </div>
        </Card>

        {/* Token Economics */}
        <div className="space-y-8">
           <Card className="enterprise-card p-8 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                 <Coins className="size-16" />
              </div>
              <div className="relative z-10">
                 <h4 className="text-sm font-black mb-6 uppercase tracking-widest text-indigo-400">Token Economics</h4>
                 <div className="text-4xl font-black mb-2">$0.0021</div>
                 <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-8">Current Avg. Cost / Student / Day</div>
                 <div className="space-y-4">
                    <div className="flex justify-between text-xs font-bold text-slate-400">
                       <span>Total Monthly Burn</span>
                       <span className="text-white">$4,284.12</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500" style={{ width: '42%' }} />
                    </div>
                    <div className="flex justify-between text-[10px] font-black text-indigo-400 uppercase">
                       <span>Budget Utilized</span>
                       <span>42%</span>
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="enterprise-card p-8 bg-white dark:bg-slate-900 border-none shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Model Distribution</h4>
              <div className="space-y-4">
                 {[
                   { name: "Llama-3-70B (Tier 1)", usage: 72, color: "indigo" },
                   { name: "Llama-3-8B (Tier 2)", usage: 24, color: "emerald" },
                   { name: "GPT-4o (Specialized)", usage: 4, color: "blue" }
                 ].map(m => (
                   <div key={m.name} className="flex items-center gap-4">
                      <div className={cn("size-3 rounded-full", `bg-${m.color}-600`)} />
                      <div className="flex-1">
                         <div className="text-[10px] font-black text-slate-900 dark:text-white leading-none mb-1">{m.name}</div>
                         <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full">
                            <div className={cn("h-full rounded-full", `bg-${m.color}-600`)} style={{ width: `${m.usage}%` }} />
                         </div>
                      </div>
                      <span className="text-[10px] font-black text-slate-500">{m.usage}%</span>
                   </div>
                 ))}
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
