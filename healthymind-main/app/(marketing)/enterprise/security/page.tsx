"use client";

import { motion } from "framer-motion";
import { 
  ShieldCheck, 
  Lock, 
  Server, 
  Database, 
  Globe, 
  FileText, 
  CheckCircle2, 
  Eye, 
  Zap, 
  History,
  Activity,
  HardDrive,
  RefreshCcw,
  Scale,
  ArrowDownToLine,
  ExternalLink,
  ShieldAlert,
  Cpu,
  Network,
  Cloud,
  ChevronRight,
  Download,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

export default function SecurityCenterPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-indigo-100">
      
      {/* EXECUTIVE SECURITY HERO — PROCUREMENT FOCUS */}
      <section className="relative pt-32 pb-48 lg:pt-48 lg:pb-64 overflow-hidden bg-slate-900 text-white">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.2),transparent)] pointer-events-none" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Badge className="mb-10 bg-white/10 hover:bg-white/20 text-indigo-300 border-white/10 px-6 py-2 rounded-full text-xs font-black uppercase tracking-[0.3em] shadow-2xl">
                <ShieldCheck className="size-4 mr-3" /> Institutional Trust Architecture
              </Badge>
              <h1 className="text-6xl lg:text-9xl font-black tracking-tighter mb-10 leading-[0.9]">
                Verified <br /><span className="text-indigo-400">Institutional</span> <br />Confidence.
              </h1>
              <p className="text-2xl text-slate-400 mb-16 leading-relaxed max-w-2xl font-medium">
                MindCampus is engineered for the world's most rigorous university procurement reviews. We combine cryptographically isolated multi-tenancy with a transparent, AI-governed trust model.
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Button size="lg" className="h-20 px-12 rounded-[2rem] text-xl font-black bg-indigo-600 hover:bg-indigo-700 shadow-[0_20px_50px_-10px_rgba(99,102,241,0.5)] transition-all hover:scale-[1.02]">
                  Download Trust Bundle <Download className="ml-3 size-5" />
                </Button>
                <Button size="lg" variant="outline" className="h-20 px-12 rounded-[2rem] text-xl font-black border-white/20 text-white hover:bg-white/10 backdrop-blur-md">
                  Architecture Specs
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Abstract Background Element */}
        <div className="absolute bottom-0 right-0 w-1/3 h-1/2 bg-indigo-600/10 blur-[120px] rounded-full translate-x-1/2 translate-y-1/2" />
      </section>

      {/* COMPLIANCE ECOSYSTEM — PHASE 11 & 18 */}
      <section className="py-40 bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row justify-between items-end gap-12 mb-32">
             <div className="max-w-2xl text-left">
                <Badge className="mb-6 bg-slate-100 text-slate-900 border-none px-6 py-2 font-black uppercase tracking-[0.2em] text-[10px]">Institutional Standards</Badge>
                <h2 className="text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">Compliant by <span className="text-indigo-600">Design.</span></h2>
             </div>
             <p className="text-xl text-slate-500 font-medium max-w-md leading-relaxed">
                Our platform undergoes continuous independent auditing to ensure adherence to global data sovereignty and student privacy mandates.
             </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { name: "FERPA", label: "US Education Privacy", icon: <Scale />, desc: "Certified compliance with US Department of Education standards for student record protection." },
              { name: "SOC2 Type II", label: "Operational Security", icon: <ShieldCheck />, desc: "Rigorous independent audit of our security, availability, and confidentiality controls." },
              { name: "GDPR", label: "Data Sovereignty", icon: <Globe />, desc: "Strict adherence to European data protection rights and multi-regional hosting requirements." },
              { name: "HIPAA", label: "Clinical Privacy", icon: <Activity />, desc: "Enterprise-grade safeguards for the processing and storage of student health data." }
            ].map((item, i) => (
              <motion.div 
                key={item.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="enterprise-card p-12 bg-slate-50 dark:bg-slate-900 border-none shadow-sm hover:shadow-2xl hover:translate-y-[-10px] transition-all duration-500 group"
              >
                <div className="size-20 rounded-[2rem] bg-white dark:bg-slate-950 text-indigo-600 flex items-center justify-center mb-10 shadow-inner border border-slate-100 dark:border-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
                  {item.icon}
                </div>
                <h4 className="text-3xl font-black text-slate-900 dark:text-white mb-3">{item.name}</h4>
                <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6">{item.label}</div>
                <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TECHNICAL TOPOLOGY — PHASE 18 */}
      <section className="py-40 bg-slate-950 text-white overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.05),transparent)] pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-[1fr_1.3fr] gap-32 items-center">
            <div className="space-y-12">
               <div>
                  <Badge className="mb-6 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 px-6 py-2 font-black uppercase tracking-[0.2em] text-[10px]">Infrastructure Intelligence</Badge>
                  <h2 className="text-5xl lg:text-7xl font-black tracking-tighter leading-none mb-8">Isolated <br />Cloud <br />Architecture.</h2>
                  <p className="text-xl text-slate-400 font-medium leading-relaxed">
                    Our multi-tenant isolation model ensures that institutional data never co-mingles at the storage, query, or processing layers.
                  </p>
               </div>

               <div className="space-y-8">
                  {[
                    { title: "Tenant Sharding", desc: "Dedicated physically isolated shards for every institutional tenant.", icon: <Database /> },
                    { title: "AES-256 At Rest", desc: "Encryption keys managed via institutional-specific KMS clusters.", icon: <Lock /> },
                    { title: "Edge Proxying", desc: "Global traffic routing with DDoS protection and PII scrubbing.", icon: <Network /> }
                  ].map(item => (
                    <div key={item.title} className="flex gap-8 group">
                       <div className="size-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          {item.icon}
                       </div>
                       <div>
                          <h4 className="text-xl font-black text-white mb-2">{item.title}</h4>
                          <p className="text-sm text-slate-500 font-medium">{item.desc}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="relative">
               <div className="p-1 rounded-[4rem] bg-gradient-to-br from-indigo-600 to-cyan-500 shadow-[0_100px_150px_-50px_rgba(99,102,241,0.3)]">
                  <div className="bg-slate-950 rounded-[3.8rem] p-12 space-y-10 overflow-hidden relative min-h-[600px]">
                     {/* Mock Infrastructure Visual */}
                     <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <Cloud className="size-6 text-indigo-400" />
                           <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Global Cluster Monitor</span>
                        </div>
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-none px-4 py-1 font-black text-[10px]">STABLE</Badge>
                     </div>

                     <div className="space-y-8">
                        <div className="p-8 rounded-3xl bg-white/5 border border-white/10">
                           <div className="flex justify-between items-end mb-6">
                              <div>
                                 <div className="text-[10px] font-black text-slate-500 uppercase mb-1">Region: Asia_South_1</div>
                                 <div className="text-2xl font-black text-white">Mumbai_Node_02</div>
                              </div>
                              <Activity className="size-8 text-indigo-400 opacity-40" />
                           </div>
                           <div className="grid grid-cols-3 gap-4">
                              {[
                                { label: "Nodes", val: "14" },
                                { label: "Load", val: "22%" },
                                { label: "Auth", val: "Verified" }
                              ].map(s => (
                                <div key={s.label} className="p-4 rounded-xl bg-slate-900 border border-white/5">
                                   <div className="text-[8px] font-black text-slate-600 uppercase mb-1">{s.label}</div>
                                   <div className="text-xs font-black text-white">{s.val}</div>
                                </div>
                              ))}
                           </div>
                        </div>

                        <Card className="p-8 rounded-3xl bg-indigo-600/10 border border-indigo-500/20">
                           <div className="flex items-center gap-4 mb-6 text-indigo-400">
                              <RefreshCcw className="size-5" />
                              <h4 className="text-sm font-black uppercase tracking-widest text-white">Disaster Recovery Metrics</h4>
                           </div>
                           <div className="grid grid-cols-2 gap-6">
                              <div className="space-y-2">
                                 <div className="text-[10px] font-black text-slate-500 uppercase">RPO (Data Loss)</div>
                                 <div className="text-2xl font-black text-white tracking-tighter">&lt; 300s</div>
                              </div>
                              <div className="space-y-2">
                                 <div className="text-[10px] font-black text-slate-500 uppercase">RTO (Recovery)</div>
                                 <div className="text-2xl font-black text-white tracking-tighter">&lt; 900s</div>
                              </div>
                           </div>
                        </Card>

                        <div className="p-8 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
                           <div className="flex items-center gap-4">
                              <div className="size-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                                 <ShieldAlert className="size-5" />
                              </div>
                              <span className="text-xs font-bold text-slate-300 tracking-wide">AI Threat Detection Active</span>
                           </div>
                           <ChevronRight className="size-4 text-slate-600" />
                        </div>
                     </div>
                  </div>
               </div>
               {/* Decorative floating badges */}
               <div className="absolute -top-10 -right-10 p-6 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 animate-bounce">
                  <ShieldCheck className="size-8 text-emerald-500" />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROCUREMENT ASSETS — PHASE 18 */}
      <section className="py-40 bg-white dark:bg-slate-950">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center mb-32">
             <Badge className="mb-6 bg-slate-100 text-slate-900 border-none px-6 py-2 font-black uppercase tracking-[0.2em] text-[10px]">Documentation Vault</Badge>
             <h2 className="text-5xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter">The Procurement <span className="text-indigo-600">Trust Bundle.</span></h2>
             <p className="text-xl text-slate-500 font-medium mt-8 leading-relaxed">
                Self-serve access to the critical documentation required for your university's technical and legal evaluation.
             </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
             {[
               { title: "Architecture Whitepaper", desc: "Detailed breakdown of the cellular isolation model.", type: "Technical" },
               { title: "SOC2 Type II Summary", desc: "Key findings from our latest external security audit.", type: "Audit" },
               { title: "BAA & DPA Template", desc: "Pre-approved legal frameworks for higher-ed.", type: "Legal" },
               { title: "BCP & DR Policy", desc: "Business continuity and disaster recovery protocols.", type: "Resilience" },
               { title: "Vulnerability Policy", desc: "Our approach to disclosure and threat mitigation.", type: "Security" },
               { title: "Accessibility (VPAT)", desc: "WCAG 2.1 AA compliance certification report.", type: "Compliance" }
             ].map((doc, i) => (
               <motion.div
                  key={doc.title}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="enterprise-card p-10 bg-slate-50 dark:bg-slate-900 border-none shadow-sm hover:shadow-2xl hover:bg-white dark:hover:bg-slate-800 transition-all duration-300 group cursor-pointer"
               >
                  <div className="flex flex-col h-full">
                     <div className="size-14 rounded-2xl bg-white dark:bg-slate-950 text-slate-400 group-hover:text-indigo-600 flex items-center justify-center mb-8 shadow-sm transition-colors">
                        <FileText className="size-7" />
                     </div>
                     <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">{doc.type}</div>
                     <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-4 group-hover:text-indigo-600 transition-colors">{doc.title}</h4>
                     <p className="text-xs text-slate-500 font-medium leading-relaxed mb-10 flex-1">{doc.desc}</p>
                     <Button variant="outline" className="w-full h-12 rounded-xl font-black border-slate-200 dark:border-slate-700 group-hover:border-indigo-600 group-hover:text-indigo-600 transition-all gap-3">
                        <Download className="size-4" /> Download PDF
                     </Button>
                  </div>
               </motion.div>
             ))}
          </div>
        </div>
      </section>

      {/* EXECUTIVE SIGN-OFF CALL TO ACTION */}
      <section className="py-40 bg-slate-900 text-white relative overflow-hidden">
         <div className="absolute inset-0 bg-indigo-600/5 mix-blend-overlay" />
         <div className="container mx-auto px-6 text-center relative z-10 max-w-4xl">
            <h2 className="text-5xl lg:text-8xl font-black mb-10 tracking-tighter leading-none">Ready for <br />technical <span className="text-indigo-400">review?</span></h2>
            <p className="text-2xl text-slate-400 mb-16 leading-relaxed font-medium">
               Our security and compliance engineers are available for architecture deep-dives with your IT and legal departments.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-8">
               <Button size="lg" className="h-20 px-12 rounded-[2rem] bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xl shadow-2xl shadow-indigo-500/30">
                  Book Technical Briefing
               </Button>
               <Button size="lg" variant="outline" className="h-20 px-12 rounded-[2rem] border-white/20 text-white font-black text-xl hover:bg-white/10 backdrop-blur-md">
                  View Security FAQ
               </Button>
            </div>
         </div>
      </section>

    </div>
  );
}

function KeyIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></svg>;
}
