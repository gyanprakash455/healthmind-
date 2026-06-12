"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShieldCheck, 
  Scale, 
  Eye, 
  Lock, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Zap, 
  Users, 
  FileText, 
  Scale as ScaleIcon,
  Fingerprint,
  Cpu,
  BrainCircuit,
  Settings2,
  ChevronRight,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

export function GovernanceEthicsBoard() {
  return (
    <div className="space-y-8 h-full">
      {/* Executive Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Fairness Index", val: "99.2/100", detail: "Demographic parity verified", color: "emerald" },
          { label: "AI Explainability", val: "100%", detail: "All decisions trace-ready", color: "indigo" },
          { label: "PII Leakage", val: "Zero", detail: "Active redaction confirmed", color: "emerald" },
          { label: "Policy Drift", val: "None", detail: "Aligned with Clinical v4.2", color: "blue" }
        ].map((item) => (
          <Card key={item.label} className="enterprise-card p-6 border-none bg-white dark:bg-slate-900 shadow-sm">
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{item.label}</div>
             <div className={cn("text-2xl font-black mb-1", `text-${item.color}-600`)}>{item.val}</div>
             <div className="text-[10px] font-medium text-slate-500">{item.detail}</div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8">
        {/* Bias & Fairness Audit */}
        <Card className="enterprise-card p-10 bg-white dark:bg-slate-900 border-none shadow-sm">
           <div className="flex items-center justify-between mb-10">
              <div>
                 <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                    <ScaleIcon className="size-6 text-indigo-600" />
                    Algorithmic Fairness Audit
                 </h3>
                 <p className="text-sm text-slate-500 font-medium mt-1">Independent institutional bias detection and parity monitoring.</p>
              </div>
              <Button variant="outline" className="h-10 rounded-xl font-black text-xs gap-2">
                 <FileText className="size-4" /> Full Report
              </Button>
           </div>

           <div className="space-y-12">
              {[
                { category: "Demographic Parity", score: 98.4, desc: "AI intervention rates are balanced across all gender identities." },
                { category: "Opportunity Equality", score: 99.1, desc: "High-acuity student identification rates are statistically equivalent across ethnicities." },
                { category: "Intervention Neutrality", score: 97.8, desc: "Recommendation variance based on socio-economic indicators is within 0.2% margin." }
              ].map((item) => (
                <div key={item.category} className="space-y-4">
                   <div className="flex justify-between items-end">
                      <div>
                         <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{item.category}</h4>
                         <p className="text-xs text-slate-500 font-medium mt-1">{item.desc}</p>
                      </div>
                      <span className="text-xl font-black text-indigo-600">{item.score}%</span>
                   </div>
                   <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all duration-1000" style={{ width: `${item.score}%` }} />
                   </div>
                </div>
              ))}
           </div>

           <div className="mt-12 p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4 mb-4">
                 <Info className="size-5 text-indigo-600" />
                 <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Auditor's Note</h4>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-relaxed italic">
                "MindCampus uses Differential Privacy in its analytics pipelines to prevent individual student re-identification during institutional benchmarking. Bias audits are performed every 24 hours."
              </p>
           </div>
        </Card>

        {/* Governance Oversight */}
        <div className="space-y-8">
           <Card className="enterprise-card p-8 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                 <Lock className="size-16" />
              </div>
              <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-6">
                    <ShieldCheck className="size-5 text-indigo-400" />
                    <h3 className="text-xl font-black">Active Guardrails</h3>
                 </div>
                 <div className="space-y-4 mb-8">
                    {[
                      { label: "PII Anonymization", status: "Active", color: "emerald" },
                      { label: "Safety Hallucination Check", status: "Active", color: "emerald" },
                      { label: "Human Oversight Trigger", status: "Enabled", color: "blue" },
                      { label: "Bias Mitigation Engine", status: "Active", color: "indigo" }
                    ].map(g => (
                      <div key={g.label} className="flex justify-between items-center p-3 rounded-xl bg-white/5 border border-white/10">
                         <span className="text-xs font-bold text-slate-400">{g.label}</span>
                         <Badge className={cn("bg-transparent border-none font-black text-[10px] uppercase tracking-widest", `text-${g.color}-400`)}>{g.status}</Badge>
                      </div>
                    ))}
                 </div>
                 <Button className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-black text-xs">Modify Global Guardrails</Button>
              </div>
           </Card>

           <Card className="enterprise-card p-8 bg-white dark:bg-slate-900 border-none shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Explainability Trace</h4>
              <div className="space-y-6">
                 <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                    <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">Last AI Decision</div>
                    <div className="text-xs font-black text-slate-900 dark:text-white mb-2">Escalated: Student ID #8291</div>
                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 text-[10px] font-medium text-slate-500 italic border border-slate-100 dark:border-slate-800">
                      "Decision based on 'Sentiment Volatility' and 'Academic Persistence' signals crossing Tier-2 threshold."
                    </div>
                 </div>
                 <Button variant="link" className="p-0 h-auto text-indigo-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
                    Open Explainability Hub <ChevronRight className="size-3" />
                 </Button>
              </div>
           </Card>

           <Card className="enterprise-card p-8 border-none bg-rose-50 dark:bg-rose-900/10 border border-rose-100 dark:border-rose-900/30">
              <div className="flex gap-4">
                 <AlertTriangle className="size-5 text-rose-600 shrink-0" />
                 <div>
                    <h4 className="text-sm font-black text-rose-600 mb-1">Governance Escalation</h4>
                    <p className="text-[10px] text-rose-500 font-bold leading-tight">
                       Minor drift detected in 'Sentiment Sensitivity' on Regional Node: Mumbai_West. Auto-correction in progress.
                    </p>
                 </div>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
