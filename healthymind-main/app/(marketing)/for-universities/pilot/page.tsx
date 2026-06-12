"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Route } from "next";
import { 
  Rocket, 
  ShieldCheck, 
  Zap, 
  Users, 
  ArrowRight, 
  PlayCircle, 
  LayoutGrid, 
  Database, 
  Globe, 
  Lock, 
  Cpu, 
  ChevronRight,
  Sparkles,
  BarChart3,
  Search,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function PilotProgramPage() {
  const [activeTab, setActiveTab] = useState("sandbox");

  return (
    <div className="min-h-screen pt-32 pb-20 bg-slate-50 dark:bg-slate-950">
      <div className="container mx-auto px-6">
        
        {/* EXECUTIVE HEADER */}
        <div className="max-w-4xl mx-auto text-center mb-24">
          <Badge className="mb-6 bg-emerald-100 text-emerald-600 border-none px-6 py-2 font-black uppercase tracking-[0.3em] text-[10px]">Institutional Sandbox Active</Badge>
          <h1 className="text-5xl lg:text-8xl font-black text-slate-900 dark:text-white mb-8 tracking-tighter leading-none">The 90-Day <br /><span className="text-indigo-600">Institutional Pilot.</span></h1>
          <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
            Experience the full operational intelligence of MindCampus with a zero-risk institutional pilot. Full feature access, clinical monitoring, and executive ROI reporting included.
          </p>
        </div>

        {/* PILOT OPERATING SYSTEM GRID */}
        <div className="grid lg:grid-cols-[400px_1fr] gap-16 items-start mb-32">
          
          {/* Left: Pilot Capabilities */}
          <div className="space-y-12">
             <div className="p-8 rounded-[3rem] bg-indigo-600 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-20">
                   <Rocket className="size-20" />
                </div>
                <div className="relative z-10">
                   <h3 className="text-2xl font-black mb-4">Fast-Track Setup</h3>
                   <p className="text-sm font-medium text-indigo-100 leading-relaxed mb-8">
                     Our automated institutional orchestrator can provision your dedicated sandbox environment in under 72 hours.
                   </p>
                   <Button className="w-full bg-white text-indigo-900 hover:bg-slate-50 font-black h-12 rounded-xl" asChild>
                      <Link href={"/for-universities/request-quote" as Route}>Apply for Pilot Phase</Link>
                   </Button>
                </div>
             </div>

             <div className="space-y-8">
                {[
                  { title: "Single-Tenant Sandbox", desc: "A physically isolated environment mirrored for your university.", icon: <Database /> },
                  { title: "Counselor Simulation", desc: "Test AI-assisted triage workflows with synthetic student populations.", icon: <Cpu /> },
                  { title: "Executive Analytics", desc: "Full access to boardroom-mode ROI and clinical intelligence reports.", icon: <BarChart3 /> },
                  { title: "Pilot Success Manager", desc: "Dedicated implementation engineer for the duration of the trial.", icon: <Users /> }
                ].map((item) => (
                  <div key={item.title} className="flex gap-6 group">
                    <div className="size-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all border border-slate-100 dark:border-slate-800">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 dark:text-white mb-1">{item.title}</h4>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Right: Interactive Sandbox Preview */}
          <Card className="enterprise-card p-4 bg-slate-900 border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden">
             <div className="bg-slate-950 rounded-[2.5rem] p-10 min-h-[600px] flex flex-col">
                <div className="flex items-center justify-between mb-12">
                   <div className="flex items-center gap-4">
                      <div className="size-10 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center text-white">
                         <PlayCircle className="size-5" />
                      </div>
                      <div>
                         <h4 className="text-sm font-black text-white leading-none">Institutional Sandbox</h4>
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Status: Ready for Provisioning</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                      {["sandbox", "simulations", "rollout"].map(t => (
                        <button 
                           key={t}
                           onClick={() => setActiveTab(t)}
                           className={cn(
                             "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                             activeTab === t ? "bg-indigo-600 text-white" : "bg-white/5 text-slate-500 hover:bg-white/10"
                           )}
                        >
                           {t}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                   <AnimatePresence mode="wait">
                      {activeTab === "sandbox" && (
                         <motion.div
                            key="sandbox"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="space-y-8 max-w-md"
                         >
                            <div className="size-24 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                               <Globe className="size-12" />
                            </div>
                            <h3 className="text-2xl font-black text-white">Global Infrastructure Simulation</h3>
                            <p className="text-sm text-slate-400 font-medium">Provision a dedicated institutional node with 12 edge points of presence across your campus network.</p>
                            <div className="grid grid-cols-2 gap-4">
                               <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                  <div className="text-[10px] font-black text-slate-500 uppercase mb-1">Latency</div>
                                  <div className="text-lg font-black text-white">18ms</div>
                               </div>
                               <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                  <div className="text-[10px] font-black text-slate-500 uppercase mb-1">Isolation</div>
                                  <div className="text-lg font-black text-emerald-400">Verifying...</div>
                               </div>
                            </div>
                             <Button className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-xl" asChild>
                                <Link href={"/for-universities/request-quote" as Route}>Start Sandbox Provisioning</Link>
                             </Button>
                         </motion.div>
                      )}

                      {activeTab === "simulations" && (
                         <motion.div
                            key="simulations"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="space-y-8 max-w-md"
                         >
                            <div className="size-24 rounded-[2rem] bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                               <Users className="size-12" />
                            </div>
                            <h3 className="text-2xl font-black text-white">Counselor Workflow Simulation</h3>
                            <p className="text-sm text-slate-400 font-medium">Test AI-generated session summaries and automated triage with 500 synthetic student interactions.</p>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-left">
                               <div className="flex items-center gap-3 mb-4">
                                  <div className="size-2 rounded-full bg-rose-500 animate-ping" />
                                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Synthetic Alert: High Risk Case</span>
                               </div>
                               <div className="h-8 w-full bg-white/10 rounded-lg flex items-center px-4 mb-4">
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Counselor Triage Active...</span>
                               </div>
                               <div className="text-[11px] font-medium text-slate-500 italic">"Simulating AI-human handoff protocol v2.4..."</div>
                            </div>
                             <Button className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-xl" asChild>
                                <Link href={"/for-universities/request-quote" as Route}>Launch Simulator</Link>
                             </Button>
                         </motion.div>
                      )}

                      {activeTab === "rollout" && (
                         <motion.div
                            key="rollout"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="space-y-8 max-w-md"
                         >
                            <div className="size-24 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                               <LayoutGrid className="size-12" />
                            </div>
                            <h3 className="text-2xl font-black text-white">Pilot Rollout Intelligence</h3>
                            <p className="text-sm text-slate-400 font-medium">Model your institution's deployment phases, from 1,000 students to full campus activation.</p>
                            <div className="space-y-4">
                               {[
                                 { step: "Phase 1: IT & Legal Signoff", p: 100 },
                                 { step: "Phase 2: Counselor Training", p: 45 },
                                 { step: "Phase 3: Student Rollout", p: 0 }
                               ].map(item => (
                                 <div key={item.step} className="text-left">
                                    <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase mb-2">
                                       <span>{item.step}</span>
                                       <span className="text-white">{item.p}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                       <div className="h-full bg-indigo-600 transition-all duration-1000" style={{ width: `${item.p}%` }} />
                                    </div>
                                 </div>
                               ))}
                            </div>
                             <Button className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-xl" asChild>
                                <Link href={"/for-universities/request-quote" as Route}>View Implementation Guide</Link>
                             </Button>
                         </motion.div>
                      )}
                   </AnimatePresence>
                </div>
             </div>
          </Card>
        </div>

        {/* GUIDANCE SECTION */}
        <div className="grid md:grid-cols-3 gap-12 mb-32">
           {[
             { title: "Zero Data Persistence", desc: "All sandbox data is cryptographically purged at the end of the pilot period.", icon: <ShieldCheck /> },
             { title: "SSO Sandbox", desc: "Integrate with your staging identity provider without touching production systems.", icon: <Lock /> },
             { title: "Support Response", desc: "Institutional pilots receive Priority 1 response times for all implementation issues.", icon: <Zap /> }
           ].map((item, i) => (
             <div key={item.title} className="space-y-6">
                <div className="size-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-indigo-600 border border-slate-100 dark:border-slate-800">
                   {item.icon}
                </div>
                <h4 className="text-xl font-black text-slate-900 dark:text-white">{item.title}</h4>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
             </div>
           ))}
        </div>

        {/* CTA SECTION */}
        <div className="p-16 rounded-[4rem] bg-indigo-600 text-white text-center relative overflow-hidden shadow-[0_50px_100px_-20px_rgba(99,102,241,0.5)]">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent)]" />
           <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-4xl lg:text-7xl font-black mb-8 leading-none">Test the future of <br />campus wellness.</h2>
              <p className="text-xl text-indigo-100 font-medium mb-12">
                 Join 12+ leading universities in our institutional sandbox program. No long-term commitment required during pilot phase.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-6">
                 <Button size="lg" className="h-16 px-10 rounded-2xl bg-white text-indigo-900 hover:bg-slate-50 font-black text-lg shadow-2xl group" asChild>
                    <Link href={"/for-universities/request-quote" as Route}>
                       Apply for Pilot <ArrowRight className="ml-3 size-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                 </Button>
                 <Button variant="outline" size="lg" className="h-16 px-10 rounded-2xl border-white/30 text-white font-black text-lg hover:bg-white/10" asChild>
                    <Link href={"/for-universities/request-quote" as Route}>Pilot Requirements</Link>
                 </Button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
