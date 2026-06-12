"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  Scale, 
  MessageSquare, 
  Activity, 
  Network, 
  Database, 
  Workflow, 
  Users, 
  AlertTriangle,
  ChevronRight,
  Sparkles,
  Command,
  Eye,
  Settings2,
  Terminal,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";

const AGENTS = [
  { id: "counselor", name: "Counselor Agent", status: "active", load: 68, task: "Triage & Intervention", icon: <Bot /> },
  { id: "compliance", name: "Compliance Agent", status: "idle", load: 12, task: "GDPR/FERPA Audit", icon: <ShieldCheck /> },
  { id: "procurement", name: "Procurement Agent", status: "active", load: 45, task: "License Provisioning", icon: <Command /> },
  { id: "deployment", name: "Deployment Agent", status: "active", load: 89, task: "Multi-tenant Scaling", icon: <Network /> },
  { id: "risk", name: "Risk Intelligence", status: "active", load: 92, task: "Anomaly Prediction", icon: <Zap /> },
  { id: "executive", name: "Executive Intel", status: "idle", load: 5, task: "ROI Forecasting", icon: <Layers /> }
];

export function AgentOrchestrationHub() {
  const [selectedAgent, setSelectedAgent] = useState(AGENTS[0]);
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newLog = `[${new Date().toLocaleTimeString()}] ${selectedAgent.name} executing: ${selectedAgent.task}...`;
      setLogs(prev => [newLog, ...prev].slice(0, 5));
    }, 3000);
    return () => clearInterval(interval);
  }, [selectedAgent]);

  return (
    <div className="grid lg:grid-cols-[1fr_350px] gap-8 h-full">
      <div className="space-y-8">
        {/* Agent Grid */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {AGENTS.map((agent) => (
            <Card 
              key={agent.id}
              className={cn(
                "enterprise-card p-6 border-none bg-white dark:bg-slate-900 cursor-pointer transition-all duration-300 group relative overflow-hidden",
                selectedAgent.id === agent.id ? "ring-2 ring-indigo-600 shadow-xl" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
              )}
              onClick={() => setSelectedAgent(agent)}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className={cn(
                  "size-12 rounded-xl flex items-center justify-center transition-colors",
                  agent.status === "active" ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                )}>
                  {agent.icon}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{agent.name}</h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{agent.status}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <span>Current Load</span>
                  <span className={cn(agent.load > 80 ? "text-rose-500" : "text-indigo-600")}>{agent.load}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.load}%` }}
                    className={cn("h-full", agent.load > 80 ? "bg-rose-500" : "bg-indigo-600")}
                  />
                </div>
                <div className="text-[10px] font-medium text-slate-400 italic">
                  Running: {agent.task}
                </div>
              </div>

              {agent.status === "active" && (
                <div className="absolute top-4 right-4">
                  <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Orchestration Plane */}
        <Card className="enterprise-card p-8 bg-slate-950 text-white border-none shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-1/3 h-full bg-[radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.1),transparent)] pointer-events-none" />
           <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-3">
                    <Workflow className="size-6 text-indigo-400" />
                    <h3 className="text-xl font-black">Orchestration Fabric</h3>
                 </div>
                 <Badge className="bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-3 py-1 font-black uppercase tracking-widest text-[10px]">Realtime Coordination</Badge>
              </div>

              <div className="grid md:grid-cols-[1fr_auto_1fr] gap-12 items-center">
                 <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Ingress Control</div>
                    <div className="size-16 rounded-full border-4 border-indigo-600/30 border-t-indigo-600 flex items-center justify-center mx-auto mb-4 animate-spin">
                       <Database className="size-6 text-indigo-400 -rotate-[360deg] animate-[spin_3s_linear_infinite_reverse]" />
                    </div>
                    <div className="text-xs font-black">1,240 events/sec</div>
                 </div>

                 <div className="flex flex-col gap-4">
                    <div className="h-0.5 w-12 bg-indigo-600/30" />
                    <div className="h-0.5 w-12 bg-indigo-600" />
                    <div className="h-0.5 w-12 bg-indigo-600/30" />
                 </div>

                 <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 text-center">Decision Logic</div>
                    <div className="space-y-3">
                       {[
                         { label: "Model Routing", val: "Llama-3-70B", status: "Optimal" },
                         { label: "Memory Retrieval", val: "InstContext_v4", status: "92ms" },
                         { label: "Tool Execution", val: "CRM_Write", status: "Success" }
                       ].map(item => (
                         <div key={item.label} className="flex justify-between items-center text-[10px] font-bold">
                            <span className="text-slate-400">{item.label}</span>
                            <span className="text-white">{item.val}</span>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        </Card>
      </div>

      {/* Sidebar: Command & Logs */}
      <aside className="space-y-6">
        <Card className="enterprise-card p-6 bg-white dark:bg-slate-900 border-none shadow-sm">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Agent Configuration</h4>
           <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                 <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Memory Persistence</div>
                 <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wide">Long-term (365d)</span>
                    <div className="size-4 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20" />
                 </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                 <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Autonomy Level</div>
                 <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wide">High (Supervised)</span>
                    <Settings2 className="size-4 text-slate-400" />
                 </div>
              </div>
           </div>
           <Button className="w-full mt-8 bg-slate-900 text-white font-black h-12 rounded-xl text-xs">Modify Governance Rules</Button>
        </Card>

        <Card className="enterprise-card p-6 bg-slate-900 border-none shadow-sm h-[400px] flex flex-col">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Terminal className="size-3" />
              Intelligence Stream
           </h4>
           <div className="flex-1 font-mono text-[10px] space-y-3 overflow-y-auto custom-scrollbar">
              {logs.map((log, i) => (
                <div key={i} className={cn(
                  "p-2 rounded border-l-2 transition-all",
                  i === 0 ? "bg-white/10 border-indigo-500 text-white" : "border-transparent text-slate-500"
                )}>
                  {log}
                </div>
              ))}
              <div className="animate-pulse text-indigo-400">_ SYSTEM LISTENING...</div>
           </div>
        </Card>
      </aside>
    </div>
  );
}
