"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomTabs, TabConfig } from "@/components/ui/tabs-custom";
import Link from "next/link";
import type { Route } from "next";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Cpu,
  Globe,
  LayoutDashboard,
  Server,
  Workflow,
  Sparkles,
  X,
  ChevronRight,
  ShieldCheck,
  UsersRound,
  TrendingUp,
  Network,
  Command,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Enterprise Design System Primitives ---
import { 
  EnterpriseContainer, 
  EnterpriseCard, 
  EnterpriseGrid, 
  EnterpriseHeading 
} from "@/components/ui/enterprise";

// --- Infrastructure Components ---
import { AgentOrchestrationHub } from "@/components/infrastructure/AgentOrchestrationHub";
import { OperationalSimulationEngine } from "@/components/infrastructure/OperationalSimulationEngine";
import { GovernanceEthicsBoard } from "@/components/infrastructure/GovernanceEthicsBoard";
import { ObservabilityControlPlane } from "@/components/infrastructure/ObservabilityControlPlane";

// --- Dynamic Visualizations ---
const AdminCampusHeatmap = dynamic(() => import("@/components/dashboard/admin-campus-heatmap").then(m => m.AdminCampusHeatmap), { 
  ssr: false, 
  loading: () => <div className="h-[450px] w-full animate-pulse bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem]" /> 
});

const quickActions = [
  { href: "/admin/tenant" as Route, label: "Infrastructure Control", detail: "Global Node Orchestration", icon: Server },
  { href: "/admin/onboarding" as Route, label: "Deployment OS", detail: "Institutional Activation", icon: Workflow },
  { href: "/admin/roi" as Route, label: "Strategic Impact", detail: "Institutional ROI Metrics", icon: BarChart3 },
];

export default function AdminGodModePage() {
  const [boardroomMode, setBoardroomMode] = useState(false);
  const [showCopilot, setShowCopilot] = useState(false);
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then(r => r.json())
      .then(d => {
        if (d.ok) setMetrics(d.metrics);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tabs: TabConfig[] = [
    {
      id: "intelligence",
      label: "Institutional Intelligence",
      content: (
        <div className={cn("space-y-12 animate-in", boardroomMode && "scale-[1.02] origin-top transition-transform duration-700")}>
           {/* Section 1: Strategic Risk Topology */}
           <EnterpriseGrid cols={2} className="lg:grid-cols-[1fr_400px]">
              <EnterpriseCard variant="white" className="p-10">
                 <EnterpriseHeading 
                    title="Campus Risk Topology" 
                    subtitle="Real-time predictive emotional volatility and node relationship intelligence."
                    badge="Active Telemetry"
                 />
                 <div className="h-[500px] w-full mt-8">
                    <AdminCampusHeatmap />
                 </div>
              </EnterpriseCard>

              <div className="space-y-8">
                 <EnterpriseCard variant="dark" className="h-full flex flex-col justify-between p-10">
                    <div>
                       <div className="size-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-8">
                          <ShieldCheck className="size-8" />
                       </div>
                       <h3 className="text-3xl font-black mb-4">Autonomous Governance</h3>
                       <p className="text-slate-400 font-medium mb-10 leading-relaxed">
                          Infrastructure scaling and intervention routing are currently managed by the Sovereign AI Core.
                       </p>
                       <div className="space-y-4">
                          {[
                            { label: "Routing Mode", val: "Autonomous" },
                            { label: "Compliance", val: "Enforced" },
                            { label: "Engagement", val: metrics?.engagement_rate || "N/A" }
                          ].map(item => (
                            <div key={item.label} className="flex justify-between items-center py-3 border-b border-white/5">
                               <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</span>
                               <span className="text-sm font-black">{item.val}</span>
                            </div>
                          ))}
                       </div>
                    </div>
                    <Button className="w-full h-14 bg-white text-slate-900 hover:bg-slate-100 font-black rounded-2xl mt-12 shadow-xl">
                       Adjust Logic Fabric
                    </Button>
                 </EnterpriseCard>
              </div>
           </EnterpriseGrid>

           {/* Section 2: Operational KPIs */}
           <EnterpriseGrid cols={3}>
              <EnterpriseCard className="p-10">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="size-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 flex items-center justify-center">
                       <TrendingUp className="size-6" />
                    </div>
                    <div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retention Delta</div>
                       <div className="text-3xl font-black text-slate-900 dark:text-white">{metrics?.retention_metrics || "+14.2%"}</div>
                    </div>
                 </div>
                 <p className="text-xs font-medium text-slate-500 leading-relaxed">
                    Improvement detected across all campus nodes since AI triage activation.
                 </p>
              </EnterpriseCard>

              <EnterpriseCard className="p-10">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="size-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 flex items-center justify-center">
                       <UsersRound className="size-6" />
                    </div>
                    <div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Population Coverage</div>
                       <div className="text-3xl font-black text-slate-900 dark:text-white">
                          {metrics?.seats_used || 0} / {metrics?.total_seats || 1000}
                       </div>
                    </div>
                 </div>
                 <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                    <div 
                       className="h-full bg-gradient-to-br from-indigo-600 to-cyan-500" 
                       style={{ width: `${Math.min(100, ((metrics?.seats_used || 0) / (metrics?.total_seats || 1)) * 100)}%` }} 
                    />
                 </div>
                 <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Optimal Node Density</div>
              </EnterpriseCard>

              <EnterpriseCard variant="gradient" className="p-10 flex flex-col justify-between">
                 <div>
                    <div className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-4">AI Evolution Engine</div>
                    <h3 className="text-2xl font-black mb-4">Strategic Impact</h3>
                    <p className="text-sm font-medium text-indigo-50 leading-relaxed">
                       Autonomous routing has reduced counselor burnout signals by 24% this quarter.
                    </p>
                 </div>
                 <Button className="bg-white text-indigo-600 hover:bg-indigo-50 font-black h-12 rounded-xl text-xs mt-8">
                    View Impact Audit
                 </Button>
              </EnterpriseCard>
           </EnterpriseGrid>
        </div>
      )
    },
    { id: "workforce", label: "AI Workforce", content: <AgentOrchestrationHub /> },
    { id: "simulation", label: "Simulation Engine", content: <OperationalSimulationEngine /> },
    { id: "governance", label: "Governance Board", content: <GovernanceEthicsBoard /> },
    { id: "observability", label: "AI Observability", content: <ObservabilityControlPlane /> }
  ];

  return (
    <EnterpriseContainer className={cn("py-12 pb-32 transition-all duration-1000", boardroomMode ? "bg-slate-50 dark:bg-slate-950 px-20 rounded-[5rem] shadow-inner" : "")}>
      {/* INSTITUTIONAL OPERATING SYSTEM HEADER */}
      <section className="mb-20 relative">
        <div className="grid gap-16 lg:grid-cols-[1fr_450px] items-end">
          <div>
            <div className="flex items-center gap-4 mb-10">
              <div className="size-14 rounded-3xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                <Command className="size-7" />
              </div>
              <Badge variant="outline" className="px-6 py-2 rounded-full border-slate-200 dark:border-slate-800 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 shadow-sm">
                 MindCampus OS v5.0 // Sovereign Infrastructure
              </Badge>
            </div>
            <h1 className={cn("font-black tracking-tighter text-slate-900 dark:text-white mb-10 transition-all duration-700", boardroomMode ? "text-9xl" : "text-7xl lg:text-8xl")}>
               Campus <span className="text-indigo-600">Control.</span>
            </h1>
            <p className={cn("text-slate-500 font-medium max-w-2xl leading-relaxed transition-all duration-700", boardroomMode ? "text-3xl" : "text-xl")}>
               Governing institutional wellness, predictive signaling, and autonomous campus operations with foundation-scale intelligence.
            </p>
          </div>

          {!boardroomMode && (
            <div className="flex flex-col gap-4">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="group flex items-center gap-8 p-8 rounded-[3rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all"
                >
                  <div className="size-16 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                    <action.icon className="size-8" />
                  </div>
                  <div className="flex-1">
                    <div className="text-lg font-black text-slate-900 dark:text-white leading-none mb-2">{action.label}</div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{action.detail}</div>
                  </div>
                  <ArrowUpRight className="size-6 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="mt-16 flex gap-4">
           <Button className="h-14 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-xl">
              System Orchestration
           </Button>
           <Button variant="outline" className="h-14 px-10 rounded-2xl border-slate-200 dark:border-slate-800 font-black" onClick={() => setBoardroomMode(!boardroomMode)}>
              {boardroomMode ? "Exit Boardroom" : "Boardroom Analytics"}
           </Button>
        </div>
      </section>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 gap-6">
           <Loader2 className="size-14 animate-spin text-indigo-600" />
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hydrating Institutional Intel...</p>
        </div>
      ) : (
        <CustomTabs tabs={tabs} />
      )}

      {/* AI ADMIN COPILOT OVERLAY */}
      <div className="fixed bottom-16 right-16 z-[60]">
         <AnimatePresence>
            {showCopilot ? (
               <motion.div
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 50, scale: 0.9 }}
                  className="w-[500px] bg-slate-950 text-white rounded-[4rem] shadow-[0_50px_150px_-30px_rgba(0,0,0,0.8)] border border-white/10 overflow-hidden mb-8"
               >
                  <div className="p-12 border-b border-white/5 flex items-center justify-between">
                     <div className="flex items-center gap-6">
                        <div className="size-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/40">
                           <Sparkles className="size-8" />
                        </div>
                        <div>
                           <h4 className="text-xl font-black">Core Intelligence</h4>
                           <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Autonomous Infrastructure</p>
                        </div>
                     </div>
                     <button onClick={() => setShowCopilot(false)} className="size-12 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-500 transition-colors">
                        <X className="size-6" />
                     </button>
                  </div>
                  <div className="p-12 min-h-[400px] flex flex-col justify-between gap-10">
                     <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-md font-medium leading-relaxed text-indigo-100">
                        "Infrastructure Analysis Complete: Global Node MU_South is experiencing high triage velocity. I've autonomously re-routed 14% of the load to MU_North."
                     </div>
                     <div className="grid gap-3">
                        {[
                          "Explain rerouting logic for MU_South",
                          "Audit autonomous governance trace",
                          "Simulate regional node failure"
                        ].map(c => (
                          <button key={c} className="w-full text-left p-6 rounded-3xl bg-white/5 hover:bg-white/10 text-sm font-bold transition-all flex justify-between items-center group border border-transparent hover:border-indigo-500/30">
                             {c}
                             <ChevronRight className="size-5 text-slate-600 group-hover:text-indigo-400" />
                          </button>
                        ))}
                     </div>
                  </div>
                  <div className="p-10 bg-white/5 border-t border-white/5">
                     <div className="relative">
                        <input className="w-full h-16 rounded-3xl bg-white/5 border border-white/10 px-8 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-600 transition-all" placeholder="Execute command..." />
                        <Button className="absolute right-3 top-3 h-10 w-10 rounded-2xl bg-indigo-600 p-0 flex items-center justify-center shadow-lg">
                           <ArrowUpRight className="size-5" />
                        </Button>
                     </div>
                  </div>
               </motion.div>
            ) : (
               <Button 
                  onClick={() => setShowCopilot(true)}
                  className="size-28 rounded-[3.5rem] bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_30px_70px_-15px_rgba(99,102,241,0.6)] flex flex-col items-center justify-center gap-3 group transition-all hover:scale-105"
               >
                  <Sparkles className="size-12 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Core Intel</span>
               </Button>
            )}
         </AnimatePresence>
      </div>
    </EnterpriseContainer>
  );
}
