"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  DollarSign, 
  HeartPulse, 
  GraduationCap, 
  BarChart3, 
  ArrowRight, 
  Users, 
  Zap, 
  Clock, 
  ShieldCheck,
  FileDown,
  LineChart,
  Presentation,
  Calculator
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ROIAnalysisPage() {
  const [population, setPopulation] = useState(25000);
  const [counselorEfficiency, setCounselorEfficiency] = useState(40);
  const [retentionLift, setRetentionLift] = useState(12);

  // ROI Calculations
  const calculations = useMemo(() => {
    const annualRetentionValue = (population * (retentionLift / 100)) * 15000; // $15k per student
    const operationalSavings = (population / 500) * 85000 * (counselorEfficiency / 100); // 1 counselor per 500 students, $85k salary
    const totalImpact = annualRetentionValue + operationalSavings;
    
    return {
      retentionValue: annualRetentionValue.toLocaleString(undefined, { maximumFractionDigits: 0 }),
      opsSavings: operationalSavings.toLocaleString(undefined, { maximumFractionDigits: 0 }),
      totalImpact: totalImpact.toLocaleString(undefined, { maximumFractionDigits: 0 }),
      totalRaw: totalImpact
    };
  }, [population, retentionLift, counselorEfficiency]);

  return (
    <div className="min-h-screen pt-32 pb-20 bg-slate-50 dark:bg-slate-950">
      <div className="container mx-auto px-4">
        {/* EXECUTIVE HEADER */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <Badge className="mb-6 bg-indigo-100 text-indigo-600 border-none px-4 py-1 font-black uppercase tracking-widest text-[10px]">Strategic Consultation</Badge>
          <h1 className="text-5xl lg:text-7xl font-black text-slate-900 dark:text-white mb-8">Measure the <span className="text-indigo-600">Impact.</span></h1>
          <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
            Our operational intelligence simulator models the fiscal and clinical impact of MindCampus based on your institutional scale and wellness objectives.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-start mb-20">
          {/* SIMULATOR CONTROLS */}
          <Card className="enterprise-card p-10 bg-white dark:bg-slate-900 border-none shadow-2xl space-y-12">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                <Calculator className="size-6 text-indigo-600" />
                Operational Simulator
              </h3>
              <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-none font-black text-[10px] uppercase tracking-widest">Version 4.2 Beta</Badge>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Student Population</label>
                  <span className="text-xl font-black text-slate-900 dark:text-white">{population.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="5000" 
                  max="250000" 
                  step="5000" 
                  value={population} 
                  onChange={(e) => setPopulation(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Counselor Triage Efficiency (%)</label>
                  <span className="text-xl font-black text-indigo-600">{counselorEfficiency}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="80" 
                  step="5" 
                  value={counselorEfficiency} 
                  onChange={(e) => setCounselorEfficiency(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Projected Retention Lift (bps)</label>
                  <span className="text-xl font-black text-emerald-600">{retentionLift} bps</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="25" 
                  step="1" 
                  value={retentionLift} 
                  onChange={(e) => setRetentionLift(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>
            </div>

            <div className="pt-10 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4">
              <Button variant="outline" className="h-12 rounded-xl font-black gap-2">
                <Presentation className="size-4" /> Share with CIO
              </Button>
              <Button variant="outline" className="h-12 rounded-xl font-black gap-2">
                <FileDown className="size-4" /> Export Proposal
              </Button>
            </div>
          </Card>

          {/* IMPACT VISUALIZATION */}
          <div className="space-y-8">
            <Card className="enterprise-card p-12 bg-gradient-to-br from-indigo-600 to-cyan-500 text-white border-none shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.1),transparent)]" />
               <div className="relative z-10">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-80">Annualized Strategic Impact</div>
                  <div className="text-6xl lg:text-7xl font-black mb-4 tracking-tighter">${calculations.totalImpact}</div>
                  <p className="text-sm font-medium text-indigo-100 leading-relaxed max-w-xs mb-8">
                    Calculated value based on retention persistence and clinical operational efficiency.
                  </p>
                  <Button className="bg-white text-indigo-900 hover:bg-slate-50 font-black h-12 px-8 rounded-xl shadow-xl">
                    Detailed Breakdown <ChevronRight className="ml-2 size-4" />
                  </Button>
               </div>
            </Card>

            <div className="grid gap-6">
              <Card className="enterprise-card p-8 bg-white dark:bg-slate-900 border-none shadow-sm flex items-center gap-6">
                <div className="size-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="size-6" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retention Value</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">${calculations.retentionValue}</div>
                </div>
              </Card>

              <Card className="enterprise-card p-8 bg-white dark:bg-slate-900 border-none shadow-sm flex items-center gap-6">
                <div className="size-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Zap className="size-6" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Efficiency</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">${calculations.opsSavings}</div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* CONSULTING SECTIONS */}
        <div className="grid md:grid-cols-3 gap-12 mb-20">
          {[
            { 
              title: "Clinical Burnout Mitigation", 
              desc: "Automated triage reduces initial contact handling by 60%, allowing counselors to focus on high-acuity interventions.",
              icon: <HeartPulse className="size-6" /> 
            },
            { 
              title: "Predictive Persistence", 
              desc: "Early identification of student disengagement signals allows for proactive institutional outreach before dropout events.",
              icon: <GraduationCap className="size-6" /> 
            },
            { 
              title: "Procurement Transparency", 
              desc: "MindCampus provides immutable audit trails for every interaction, simplifying institutional compliance reviews.",
              icon: <ShieldCheck className="size-6" /> 
            }
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="space-y-6"
            >
              <div className="size-14 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-indigo-600 border border-slate-100 dark:border-slate-800">
                {item.icon}
              </div>
              <h4 className="text-xl font-black text-slate-900 dark:text-white">{item.title}</h4>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="p-16 rounded-[4rem] bg-slate-950 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.1),transparent)]" />
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-4xl lg:text-6xl font-black mb-8">Ready for an institutional <span className="text-indigo-400">audit?</span></h2>
            <p className="text-xl text-slate-400 font-medium mb-12">
              Our implementation engineers can perform a custom ROI analysis for your specific campus infrastructure.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <Button size="lg" className="h-16 px-10 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black text-lg shadow-2xl shadow-indigo-500/40">
                Book ROI Consultation
              </Button>
              <Button variant="outline" size="lg" className="h-16 px-10 rounded-2xl border-white/20 text-white font-black text-lg hover:bg-white/10">
                View Evidence Base
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>
  );
}
