"use client";

import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Building2, CheckCircle2, Cpu, Globe, Lock, Scale, Server, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const OVERVIEW = [
   "University-wide wellness intelligence",
   "Centralized student support",
   "AI-powered risk detection",
   "Counselor efficiency analytics",
   "Retention intelligence",
   "Campus operational analytics",
];

const PLANS = [
   {
      name: "Campus Starter",
      capacity: "Up to 2,000 seats",
      counselorSupport: "Core counselor workspace",
      analytics: "Baseline wellness, adoption, and retention dashboards",
      sso: "SAML 2.0 + OIDC",
      deployment: "Standard tenant deployment",
      compliance: "FERPA-aligned controls",
   },
   {
      name: "Institutional Intelligence",
      capacity: "Up to 10,000 seats",
      counselorSupport: "Dedicated implementation + counselor success",
      analytics: "Risk detection, cohort analytics, and retention forecasting",
      sso: "SAML, OIDC, and domain auto-claim",
      deployment: "Isolated university workspace",
      compliance: "FERPA, SOC 2, and audit logging",
      highlighted: true,
   },
   {
      name: "University OS",
      capacity: "Unlimited seats",
      counselorSupport: "White-glove rollout team",
      analytics: "Cross-campus intelligence, engagement, and operational planning",
      sso: "SSO, SCIM, and identity federation",
      deployment: "Single-tenant or private cloud",
      compliance: "Procurement-ready governance pack",
   },
];

const FLOW = [
   { step: "1", title: "University Setup", desc: "Configure your institutional profile, domain, and security policies." },
   { step: "2", title: "Upload Students", desc: "Import your student directory via secure CSV provisioning." },
   { step: "3", title: "Provision Accounts", desc: "Automatically create student accounts and assign licensed seats." },
   { step: "4", title: "Campus Goes Live", desc: "Students login instantly and gain access to wellness resources." },
];

const TRUST = [
   { title: "SSO & identity", desc: "SAML 2.0, OIDC, SCIM, and university domain auto-claim.", icon: <Globe className="size-5" /> },
   { title: "Tenant isolation", desc: "University-scoped data boundaries and row-level protections.", icon: <Server className="size-5" /> },
   { title: "Audit logging", desc: "Institutional provisioning events and seat assignments are recorded.", icon: <ShieldCheck className="size-5" /> },
   { title: "Compliance", desc: "Procurement-friendly controls for FERPA, SOC 2, and privacy reviews.", icon: <Lock className="size-5" /> },
];

export default function ForUniversitiesPage() {
   return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 selection:bg-indigo-100">
         <section className="relative overflow-hidden border-b border-slate-100 bg-white pt-28 pb-24 dark:border-slate-800 dark:bg-slate-950 lg:pt-40 lg:pb-32">
            <div className="absolute inset-y-0 right-0 w-[60vw] bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.14),transparent_55%)]" />
            <div className="container relative mx-auto px-6">
               <div className="grid gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                  <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                     <Badge className="mb-6 bg-indigo-100 text-indigo-700 border-none px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Institutional Onboarding</Badge>
                     <h1 className="max-w-4xl text-5xl font-black tracking-tighter text-slate-900 dark:text-white lg:text-7xl leading-[0.92]">
                        Deploy MindCampus Across Your Entire University.
                     </h1>
                     <p className="mt-8 max-w-2xl text-lg font-medium leading-relaxed text-slate-500">
                        Securely onboard students, counselors, and departments with centralized institutional access and AI-powered student wellness infrastructure.
                     </p>
                     <div className="mt-10 flex flex-wrap gap-4">
                        <Button size="lg" className="h-14 rounded-2xl bg-indigo-600 px-8 font-black text-white hover:bg-indigo-700 shadow-2xl shadow-indigo-500/20" asChild>
                           <Link href={"/tenant/onboarding" as Route}>Start Institutional Deployment</Link>
                        </Button>
                        <Button size="lg" variant="outline" className="h-14 rounded-2xl border-slate-200 px-8 font-black hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900" asChild>
                           <Link href={"/for-universities/pilot" as Route}>Start 30-Day Pilot</Link>
                        </Button>
                     </div>
                     <div className="mt-6 flex flex-wrap gap-3">
                        <Button variant="ghost" className="h-10 rounded-xl font-bold text-slate-500" asChild>
                           <Link href={"/tenant/onboarding?step=3" as Route}>Upload Student Directory</Link>
                        </Button>
                        <Button variant="ghost" className="h-10 rounded-xl font-bold text-slate-500" asChild>
                           <Link href={"/tenant/onboarding" as Route}>Launch Campus Workspace</Link>
                        </Button>
                     </div>
                     <div className="mt-12 grid gap-4 sm:grid-cols-3">
                        {[
                           { value: "Institutional", label: "Tenant Workspace" },
                           { value: "CSV", label: "Directory Import" },
                           { value: "SAML 2.0", label: "SSO Identity" },
                        ].map((metric) => (
                           <div key={metric.label} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                              <div className="text-2xl font-black text-slate-900 dark:text-white">{metric.value}</div>
                              <div className="mt-1 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{metric.label}</div>
                           </div>
                        ))}
                     </div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, scale: 0.95, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
                     <Card className="relative overflow-hidden rounded-[2.75rem] border-none bg-slate-900 p-5 shadow-[0_50px_120px_-40px_rgba(15,23,42,0.75)]">
                        <div className="rounded-[2.25rem] border border-white/5 bg-slate-950 p-7 text-white">
                           <div className="mb-8 flex items-center justify-between">
                              <div className="flex gap-2">
                                 <span className="size-3 rounded-full bg-rose-500" />
                                 <span className="size-3 rounded-full bg-amber-500" />
                                 <span className="size-3 rounded-full bg-emerald-500" />
                              </div>
                              <Badge className="border border-indigo-500/30 bg-indigo-600/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-300">Campus Intelligence</Badge>
                           </div>

                           <div className="grid gap-4 sm:grid-cols-3">
                              {[
                                 { label: "Campus risk", value: "Low", tone: "emerald" },
                                 { label: "AI latency", value: "24ms", tone: "indigo" },
                                 { label: "Imported students", value: "1,248", tone: "cyan" },
                              ].map((item) => (
                                 <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                    <div className="text-[8px] font-black uppercase tracking-[0.24em] text-slate-500">{item.label}</div>
                                    <div className={cn("mt-2 text-2xl font-black", item.tone === "emerald" && "text-emerald-400", item.tone === "indigo" && "text-indigo-400", item.tone === "cyan" && "text-cyan-400")}>{item.value}</div>
                                 </div>
                              ))}
                           </div>

                           <div className="mt-6 rounded-[2rem] border border-indigo-500/20 bg-indigo-600/10 p-6">
                              <div className="flex items-center justify-between">
                                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-300">
                                    <Cpu className="size-4" />
                                    University risk routing
                                 </div>
                                 <span className="text-[10px] font-black uppercase tracking-[0.24em] text-indigo-300">98% match</span>
                              </div>
                              <div className="mt-4 h-12 overflow-hidden rounded-2xl bg-white/10">
                                 <div className="h-full w-2/3 bg-gradient-to-r from-indigo-500 to-cyan-400" />
                              </div>
                              <p className="mt-4 text-sm text-slate-300">Centralize support signals, counselor handoffs, and institutional response planning in a single workspace.</p>
                           </div>

                           <div className="mt-6 grid gap-4 sm:grid-cols-2">
                              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                                 <ShieldCheck className="size-5 text-emerald-400" />
                                 <div className="mt-3 text-xs font-black uppercase tracking-[0.24em] text-slate-500">Compliance</div>
                                 <div className="mt-1 font-black text-white">FERPA-ready</div>
                              </div>
                              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                                 <Users className="size-5 text-indigo-400" />
                                 <div className="mt-3 text-xs font-black uppercase tracking-[0.24em] text-slate-500">Seat velocity</div>
                                 <div className="mt-1 font-black text-white">+1,240 / hr</div>
                              </div>
                           </div>
                        </div>
                     </Card>
                  </motion.div>
               </div>
            </div>
         </section>

         <section className="py-24 lg:py-32">
            <div className="container mx-auto px-6">
               <div className="mx-auto mb-16 max-w-4xl text-center">
                  <Badge className="mb-5 bg-slate-900 text-white border-none px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Institutional platform overview</Badge>
                  <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-6xl">Built to operate across the university.</h2>
               </div>

               <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {OVERVIEW.map((item, index) => (
                     <motion.div key={item} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
                        <Card className="h-full rounded-[2rem] border-none bg-white p-7 shadow-sm dark:bg-slate-900">
                           <div className="mb-5 size-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-slate-950">
                              <CheckCircle2 className="size-5" />
                           </div>
                           <div className="text-xl font-black text-slate-900 dark:text-white">{item}</div>
                        </Card>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         <section className="border-y border-slate-100 bg-slate-50 py-24 dark:border-slate-800 dark:bg-slate-950 lg:py-32">
            <div className="container mx-auto px-6">
               <div className="mx-auto mb-16 max-w-4xl text-center">
                  <Badge className="mb-5 bg-indigo-100 text-indigo-700 border-none px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em]">University subscription plans</Badge>
                  <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-6xl">Institutional pricing without student plans.</h2>
               </div>

               <div className="grid gap-6 lg:grid-cols-3">
                  {PLANS.map((plan) => (
                     <Card key={plan.name} className={cn("rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900", plan.highlighted && "ring-2 ring-indigo-500/20") }>
                        {plan.highlighted ? <Badge className="mb-6 bg-indigo-600 text-white border-none px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Most requested</Badge> : <div className="mb-6 h-8" />}
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">{plan.name}</h3>
                        <div className="mt-4 space-y-3 text-sm text-slate-500">
                           <p><span className="font-black text-slate-900 dark:text-white">Capacity:</span> {plan.capacity}</p>
                           <p><span className="font-black text-slate-900 dark:text-white">Counselor support:</span> {plan.counselorSupport}</p>
                           <p><span className="font-black text-slate-900 dark:text-white">Analytics:</span> {plan.analytics}</p>
                           <p><span className="font-black text-slate-900 dark:text-white">SSO:</span> {plan.sso}</p>
                           <p><span className="font-black text-slate-900 dark:text-white">Deployment:</span> {plan.deployment}</p>
                           <p><span className="font-black text-slate-900 dark:text-white">Compliance:</span> {plan.compliance}</p>
                        </div>
                        <Button asChild className={cn("mt-8 h-12 w-full rounded-2xl font-black", plan.highlighted ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-900 text-white hover:bg-slate-800")}>
                           <Link href={"/for-universities/request-quote" as Route}>Request Institutional Access</Link>
                        </Button>
                     </Card>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-24 lg:py-32">
            <div className="container mx-auto px-6">
               <div className="mx-auto mb-16 max-w-4xl text-center">
                  <Badge className="mb-5 bg-slate-900 text-white border-none px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em]">University onboarding flow</Badge>
                  <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-6xl">The institutional procurement path is built in.</h2>
               </div>

               <div className="grid gap-6 lg:grid-cols-4">
                  {FLOW.map((item) => (
                     <Card key={item.step} className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-black text-white">{item.step}</div>
                        <h3 className="mt-5 text-xl font-black text-slate-900 dark:text-white">{item.title}</h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-500">{item.desc}</p>
                     </Card>
                  ))}
               </div>

               <div className="mt-10 rounded-[2.5rem] border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                     <div>
                        <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">CSV provisioning</div>
                        <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">Roster import, seat allocation, and onboarding links.</h3>
                     </div>
                     <Button size="lg" className="h-14 rounded-2xl bg-indigo-600 px-8 font-black text-white hover:bg-indigo-700" asChild>
                        <Link href={"/for-universities/request-quote" as Route}>Open institutional onboarding</Link>
                     </Button>
                  </div>
                  <div className="mt-6 grid gap-3 md:grid-cols-3">
                     {[
                        "University domain validation",
                        "Duplicate student and seat checks",
                        "Successful import and error CSV export",
                     ].map((item) => (
                        <div key={item} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">{item}</div>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         <section className="py-24 lg:py-32 bg-slate-50 dark:bg-slate-950">
            <div className="container mx-auto px-6">
               <div className="mx-auto mb-16 max-w-4xl text-center">
                  <Badge className="mb-5 bg-indigo-100 text-indigo-700 border-none px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Security and isolation</Badge>
                  <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-6xl">Trusted by procurement and IT teams.</h2>
               </div>

               <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                  {TRUST.map((item) => (
                     <Card key={item.title} className="rounded-[2rem] border-none bg-white p-7 shadow-sm dark:bg-slate-900">
                        <div className="mb-5 size-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-slate-950">
                           {item.icon}
                        </div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white">{item.title}</h3>
                        <p className="mt-3 text-sm leading-relaxed text-slate-500">{item.desc}</p>
                     </Card>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-24 lg:py-32">
            <div className="container mx-auto px-6">
               <Card className="relative overflow-hidden rounded-[3rem] border-none bg-indigo-600 p-10 text-white shadow-[0_50px_120px_-40px_rgba(79,70,229,0.65)] lg:p-16">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_45%)]" />
                  <div className="relative z-10 mx-auto max-w-4xl text-center">
                     <Badge className="mb-8 border-none bg-white px-5 py-2 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-700">Institutional acquisition</Badge>
                     <h2 className="text-4xl font-black tracking-tighter lg:text-7xl">Start the university rollout with one request.</h2>
                     <p className="mx-auto mt-6 max-w-2xl text-lg font-medium text-indigo-100">Move from procurement review to tenant activation and student provisioning without leaving the For Universities flow.</p>
                     <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <Button size="lg" className="h-14 rounded-2xl bg-white px-8 font-black text-indigo-700 hover:bg-slate-50" asChild>
                           <Link href={"/for-universities/request-quote" as Route}>Request Institutional Access</Link>
                        </Button>
                        <Button size="lg" variant="outline" className="h-14 rounded-2xl border-white/30 px-8 font-black text-white hover:bg-white/10" asChild>
                           <Link href={"/for-universities/pilot" as Route}>Start Institutional Pilot</Link>
                        </Button>
                     </div>
                  </div>
               </Card>
            </div>
         </section>
      </div>
   );
}
