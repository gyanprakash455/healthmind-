"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  RotateCcw, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Zap, 
  ShieldCheck, 
  AlertTriangle,
  History,
  Activity,
  LayoutGrid,
  Search,
  CheckCircle2,
  Cpu,
  BrainCircuit,
  Settings,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const SCENARIOS = [
  { id: "stress", name: "Midterm Stress Surge", desc: "Simulate +40% increase in critical signals during exam weeks.", type: "Operational" },
  { id: "staffing", name: "Counselor Resignation", desc: "Simulate -20% clinical capacity and its impact on triage SLAs.", type: "Staffing" },
  { id: "policy", name: "Strict AI Governance", desc: "Simulate impact of 100% human-in-the-loop on intervention latency.", type: "Governance" },
  { id: "onboarding", name: "Hyperscale Onboarding", desc: "Simulate provisioning 50,000 students in 24 hours.", type: "Infrastructure" }
];

export function OperationalSimulationEngine() {
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0);

  const startSimulation = () => {
    setIsSimulating(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsSimulating(false);
          return 100;
        }
        return p + 2;
      });
    }, 50);
  };

  return (
    <div className="grid lg:grid-cols-[400px_1fr] gap-8 h-full">
      {/* Scenario Selection */}
      <aside className="space-y-6">
        <div className="px-2">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Simulation Catalog</h3>
           <div className="space-y-3">
              {SCENARIOS.map((s) => (
                <div 
                  key={s.id}
                  className={cn(
                    "p-6 rounded-2xl border-2 transition-all cursor-pointer group relative overflow-hidden",
                    selectedScenario.id === s.id ? "border-indigo-600 bg-white dark:bg-slate-900 shadow-sm" : "border-transparent bg-slate-50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800"
                  )}
                  onClick={() => setSelectedScenario(s)}
                >
                   <div className="flex items-center justify-between mb-2">
                      <Badge className={cn(
                        "px-2 py-0.5 text-[8px] font-black uppercase tracking-widest border-none",
                        s.type === "Operational" ? "bg-indigo-100 text-indigo-600" :
                        s.type === "Staffing" ? "bg-rose-100 text-rose-600" :
                        s.type === "Governance" ? "bg-amber-100 text-amber-600" :
                        "bg-emerald-100 text-emerald-600"
                      )}>
                        {s.type}
                      </Badge>
                   </div>
                   <h4 className="text-sm font-black text-slate-900 dark:text-white mb-1">{s.name}</h4>
                   <p className="text-[11px] text-slate-500 font-medium leading-relaxed">{s.desc}</p>
                </div>
              ))}
           </div>
        </div>

        <Card className="enterprise-card p-6 bg-slate-900 text-white border-none shadow-xl">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Simulation Ethics</h4>
           <p className="text-[10px] font-medium text-slate-400 leading-relaxed italic">
             "All simulations utilize anonymized synthetic datasets and do not affect live production environments. Governance overrides are disabled during active sims."
           </p>
        </Card>
      </aside>

      {/* Simulation Control Plane */}
      <div className="space-y-8">
         <Card className="enterprise-card p-10 bg-white dark:bg-slate-900 border-none shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-12">
               <div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">{selectedScenario.name}</h2>
                  <p className="text-slate-500 font-medium">Digital Institutional Twin Modeling v2.4</p>
               </div>
               <div className="flex gap-4">
                  <Button variant="outline" className="h-12 px-6 rounded-xl font-black gap-2" disabled={isSimulating}>
                     <Settings className="size-4" /> Parameters
                  </Button>
                  <Button 
                    className={cn(
                      "h-12 px-8 rounded-xl font-black gap-3 shadow-xl transition-all",
                      isSimulating ? "bg-slate-100 text-slate-400" : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-500/20"
                    )}
                    onClick={startSimulation}
                    disabled={isSimulating}
                  >
                     {isSimulating ? <RotateCcw className="size-4 animate-spin" /> : <Play className="size-4 fill-current" />}
                     {isSimulating ? "Simulating..." : "Execute Simulation"}
                  </Button>
               </div>
            </div>

            {isSimulating && (
              <div className="mb-12 space-y-4">
                 <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Processing Digital Twin State...</span>
                    <span className="text-2xl font-black text-slate-900 dark:text-white">{progress}%</span>
                 </div>
                 <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-indigo-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                 </div>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-8">
               {[
                 { label: "SLA Impact", val: "-14.2%", trend: "down", icon: <Activity /> },
                 { label: "Counselor Load", val: "+28.1%", trend: "up", icon: <Users /> },
                 { label: "AI Accuracy", val: "99.8%", trend: "stable", icon: <BrainCircuit /> }
               ].map((stat) => (
                 <div key={stat.label} className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-3 mb-4">
                       <div className="size-10 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-indigo-600">
                          {stat.icon}
                       </div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</span>
                    </div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white">{stat.val}</div>
                    <div className="text-[10px] font-black text-rose-500 mt-2 flex items-center gap-1">
                       {stat.trend === "up" ? <TrendingUp className="size-3" /> : <TrendingUp className="size-3 rotate-180" />}
                       PROJECTED VARIANCE
                    </div>
                 </div>
               ))}
            </div>

            {/* Live Chart Placeholder */}
            <div className="mt-12 h-[300px] w-full rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center relative overflow-hidden group">
               <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-full h-full" viewBox="0 0 1000 300">
                     <path d="M0 150 Q 250 50, 500 150 T 1000 150" fill="none" stroke="currentColor" strokeWidth="4" />
                     <path d="M0 200 Q 250 100, 500 200 T 1000 200" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="10 10" />
                  </svg>
               </div>
               <div className="text-center relative z-10">
                  <div className="size-16 rounded-2xl bg-white dark:bg-slate-900 shadow-xl flex items-center justify-center mx-auto mb-4 text-indigo-600">
                     <BarChart3 className="size-8" />
                  </div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">Predictive Variance Heatmap</h4>
                  <p className="text-xs text-slate-500 font-medium mt-1 uppercase tracking-widest">Awaiting Simulation Completion</p>
               </div>
            </div>
         </Card>

         <div className="grid sm:grid-cols-2 gap-8">
            <Card className="enterprise-card p-8 border-none bg-indigo-600 text-white shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10">
                  <Zap className="size-16" />
               </div>
               <div className="relative z-10">
                  <h4 className="text-lg font-black mb-2">Auto-Optimization</h4>
                  <p className="text-sm font-medium text-indigo-100 leading-relaxed mb-6">
                     MindCampus can automatically apply mitigation strategies discovered in simulation to live production workflows.
                  </p>
                  <Button className="bg-white text-indigo-600 hover:bg-indigo-50 font-black h-10 px-6 rounded-xl text-xs">Configure Autopilot</Button>
               </div>
            </Card>
            <Card className="enterprise-card p-8 border-none bg-white dark:bg-slate-900 shadow-sm">
               <h4 className="text-lg font-black text-slate-900 dark:text-white mb-2">Simulation History</h4>
               <div className="space-y-4">
                  {[
                    { name: "Fall 2025 Stress Test", date: "2 days ago", score: "Resilient" },
                    { name: "Regional Node Failure", date: "5 days ago", score: "Recovered" }
                  ].map(h => (
                    <div key={h.name} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                       <div>
                          <div className="text-xs font-black text-slate-900 dark:text-white">{h.name}</div>
                          <div className="text-[10px] text-slate-400 font-medium">{h.date}</div>
                       </div>
                       <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] uppercase tracking-widest">{h.score}</Badge>
                    </div>
                  ))}
               </div>
            </Card>
         </div>
      </div>
    </div>
  );
}
