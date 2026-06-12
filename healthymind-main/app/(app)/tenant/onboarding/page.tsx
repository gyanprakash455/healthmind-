"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Activity, ArrowRight, BarChart3, Building2, CheckCircle2, Globe, Lock, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UniversityControlCenter } from "@/components/university/UniversityControlCenter";
import { UniversityRosterImport } from "@/components/university/UniversityRosterImport";
import { cn } from "@/lib/utils";

const ACTIVATION_STEPS = [
  { id: 1, title: "University Information", desc: "Profile, domain, and institutional scale" },
  { id: 2, title: "Workspace Branding", desc: "Logo, colors, and welcome experience" },
  { id: 3, title: "Identity Governance", desc: "SSO metadata and security policies" },
  { id: 4, title: "Student Provisioning", desc: "CSV roster import and account creation" },
  { id: 5, title: "Campus Launch", desc: "Activation summary and analytics" },
];

export default function TenantOnboardingPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [universityInfo, setUniversityInfo] = useState({
    name: "",
    domain: "",
    adminEmail: "",
    studentCount: "",
    departments: "",
  });
  const [branding, setBranding] = useState({
    logo: null as string | null,
    primaryColor: "#4f46e5",
    welcomeMessage: "Welcome to MindCampus",
  });
  const [isProvisioning, setIsProvisioning] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="container mx-auto flex h-20 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
              <Building2 className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">University tenant activation</h1>
              <p className="mt-1 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                Tenant: {universityInfo.name || "New Institution"} | {universityInfo.domain || "Domain Pending"}
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right">
              <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Deployment readiness</div>
              <div className="mt-1 flex items-center gap-3">
                <div className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full w-2/3 rounded-full bg-indigo-600" />
                </div>
                <span className="text-sm font-black text-indigo-600">67%</span>
              </div>
            </div>
            <Button className="rounded-2xl bg-slate-900 px-6 font-black text-white hover:bg-slate-800">Save progress</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr_320px]">
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {ACTIVATION_STEPS.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveStep(item.id)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-3xl border p-4 text-left transition-all",
                  activeStep === item.id
                    ? "border-indigo-200 bg-white shadow-sm dark:border-indigo-500/30 dark:bg-slate-900"
                    : "border-slate-100 bg-white/70 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                )}
              >
                <div className={cn("flex size-9 items-center justify-center rounded-2xl text-xs font-black", activeStep >= item.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 dark:bg-slate-800")}>{item.id}</div>
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white">{item.title}</div>
                  <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.desc}</div>
                </div>
              </button>
            ))}

            <Card className="rounded-[2rem] border-none bg-indigo-600 p-5 text-white shadow-xl">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-100">
                <ShieldCheck className="size-4" />
                Security posture
              </div>
              <p className="mt-3 text-sm text-indigo-100/90">Tenant isolation, RLS, and audit logs keep university data separated from every other tenant.
              </p>
            </Card>
          </aside>

          <main className="space-y-6">
            <Card className="rounded-[3rem] border-none bg-white p-6 shadow-2xl dark:bg-slate-900 lg:p-10">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <Badge className="mb-4 bg-indigo-100 text-indigo-700 border-none px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Institutional deployment</Badge>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white">Activate the university tenant and provision students.</h2>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-slate-500">Use this workspace to claim the university domain, import CSV rosters, generate onboarding links, and manage seat allocation for licensed students.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Tenant isolation", value: "Enabled" },
                    { label: "Seat ledger", value: "Synced" },
                    { label: "Audit logs", value: "Active" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-slate-50 px-4 py-3 text-left dark:bg-slate-950">
                      <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
                      <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {[
                  { title: "University-wide wellness intelligence", icon: <Activity className="size-5" /> },
                  { title: "Student access provided by university", icon: <Sparkles className="size-5" /> },
                  { title: "No personal subscription prompts", icon: <Lock className="size-5" /> },
                ].map((item) => (
                  <div key={item.title} className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-slate-900">{item.icon}</div>
                    <div className="mt-4 text-lg font-black text-slate-900 dark:text-white">{item.title}</div>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-2">
                <Card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400"><Globe className="size-4 text-indigo-600" /> Identity governance</div>
                  <p className="mt-3 text-sm text-slate-500">University domains, SSO metadata, and secure onboarding tokens keep student access constrained to the licensed tenant.</p>
                </Card>
                <Card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400"><BarChart3 className="size-4 text-indigo-600" /> Deployment telemetry</div>
                  <p className="mt-3 text-sm text-slate-500">Monitor roster imports, activation rates, and seat allocation from the same university-only control surface.</p>
                </Card>
              </div>

              <div className="mt-10 border-t border-slate-100 pt-8 dark:border-slate-800">
                {activeStep === 1 && (
                  <div className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">University Name</label>
                        <input 
                          type="text" 
                          value={universityInfo.name}
                          onChange={(e) => setUniversityInfo({...universityInfo, name: e.target.value})}
                          placeholder="e.g. Stanford University"
                          className="w-full h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:bg-slate-950 dark:border-slate-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Institutional Domain</label>
                        <input 
                          type="text" 
                          value={universityInfo.domain}
                          onChange={(e) => setUniversityInfo({...universityInfo, domain: e.target.value})}
                          placeholder="e.g. stanford.edu"
                          className="w-full h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:bg-slate-950 dark:border-slate-800" 
                        />
                      </div>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Admin Email</label>
                        <input 
                          type="email" 
                          value={universityInfo.adminEmail}
                          onChange={(e) => setUniversityInfo({...universityInfo, adminEmail: e.target.value})}
                          placeholder="admin@university.edu"
                          className="w-full h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:bg-slate-950 dark:border-slate-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Expected Students</label>
                        <input 
                          type="number" 
                          value={universityInfo.studentCount}
                          onChange={(e) => setUniversityInfo({...universityInfo, studentCount: e.target.value})}
                          placeholder="e.g. 5000"
                          className="w-full h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:bg-slate-950 dark:border-slate-800" 
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Welcome Message</label>
                      <input 
                        type="text" 
                        value={branding.welcomeMessage}
                        onChange={(e) => setBranding({...branding, welcomeMessage: e.target.value})}
                        className="w-full h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:bg-slate-950 dark:border-slate-800" 
                      />
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Workspace Primary Color</label>
                        <div className="flex gap-4">
                          <input 
                            type="color" 
                            value={branding.primaryColor}
                            onChange={(e) => setBranding({...branding, primaryColor: e.target.value})}
                            className="size-12 rounded-xl cursor-pointer border-none p-0" 
                          />
                          <input 
                            type="text" 
                            value={branding.primaryColor}
                            onChange={(e) => setBranding({...branding, primaryColor: e.target.value})}
                            className="flex-1 h-12 rounded-2xl border border-slate-100 bg-slate-50 px-4 text-sm font-medium dark:bg-slate-950 dark:border-slate-800" 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Logo Upload</label>
                        <div className="h-12 w-full rounded-2xl border border-dashed border-slate-200 flex items-center justify-center text-xs font-bold text-slate-400 dark:border-slate-800">
                          Click to upload institutional logo
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="grid gap-4 md:grid-cols-2">
                    {[
                      { title: "SAML 2.0 Integration", desc: "Upload XML metadata or provide SSO entry point URL.", icon: <ShieldCheck className="size-5" /> },
                      { title: "Domain Auto-Claim", desc: "Automatically provision students from verified domains.", icon: <Globe className="size-5" /> },
                    ].map((item) => (
                      <Card key={item.title} className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-slate-900">{item.icon}</div>
                        <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-white">{item.title}</h3>
                        <p className="mt-2 text-sm text-slate-500">{item.desc}</p>
                      </Card>
                    ))}
                  </div>
                )}

                {activeStep === 4 && (
                  <UniversityRosterImport 
                    institutionName={universityInfo.name || "University"} 
                    seatLimit={parseInt(universityInfo.studentCount) || 2400} 
                    allowedDomains={[universityInfo.domain].filter(Boolean)}
                    importUrl="/api/for-universities/roster-import"
                  />
                )}

                {activeStep === 5 && (
                  <div className="text-center py-12">
                    <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30">
                      <CheckCircle2 className="size-10" />
                    </div>
                    <h3 className="mt-6 text-2xl font-black text-slate-900 dark:text-white">Campus Workspace Ready</h3>
                    <p className="mt-2 text-slate-500 max-w-md mx-auto">All institutional controls have been activated. {universityInfo.name} students can now login using their university credentials.</p>
                    <Button className="mt-8 h-14 rounded-2xl bg-indigo-600 px-10 font-black text-white hover:bg-indigo-700" asChild>
                       <Link href="/admin">Launch Admin Control Center</Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-8 dark:border-slate-800">
                <Button variant="ghost" className="rounded-2xl px-5 font-black text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" onClick={() => setActiveStep((current) => Math.max(current - 1, 1))}>
                  <Users className="mr-2 size-4" /> Previous step
                </Button>
                <Button className="rounded-2xl bg-indigo-600 px-6 font-black text-white hover:bg-indigo-700" onClick={() => setActiveStep((current) => Math.min(current + 1, 5))}>
                  Continue deployment <ArrowRight className="ml-2 size-4" />
                </Button>
              </div>
            </Card>

            <UniversityControlCenter 
              institutionName={universityInfo.name || "University"} 
              seatLimit={parseInt(universityInfo.studentCount) || 2400} 
              activeSeats={0} 
            />
          </main>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <Card className="rounded-[2rem] border-none bg-slate-900 p-6 text-white shadow-2xl">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                <Sparkles className="size-4 text-indigo-400" />
                AI onboarding copilot
              </div>
              <p className="mt-4 text-sm text-slate-300">"Your university domain has been claimed. Import the roster next to provision student access and activate the campus license."</p>
            </Card>

            <Card className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400"><Users className="size-4 text-indigo-600" /> Onboarding completion</div>
              <div className="mt-5 flex items-center justify-center py-4">
                <div className="relative flex size-32 items-center justify-center rounded-full border-8 border-slate-100 dark:border-slate-800">
                  <div className="absolute inset-0 rounded-full border-8 border-indigo-600 border-t-transparent border-l-transparent -rotate-45" />
                  <div className="text-center">
                    <div className="text-3xl font-black text-slate-900 dark:text-white">67%</div>
                    <div className="text-[8px] font-black uppercase tracking-[0.24em] text-slate-400">Ready</div>
                  </div>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950">
                  <span className="text-slate-500">Domain claim</span>
                  <span className="font-black text-emerald-600">Verified</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950">
                  <span className="text-slate-500">Roster import</span>
                  <span className="font-black text-indigo-600">Pending</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950">
                  <span className="text-slate-500">Activation</span>
                  <span className="font-black text-slate-900 dark:text-white">Ready</span>
                </div>
              </div>
            </Card>

            <Card className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400"><CheckCircle2 className="size-4 text-emerald-600" /> Proven controls</div>
              <div className="mt-4 space-y-3 text-sm text-slate-500">
                <p>Tenant-aware access control</p>
                <p>Strict roster validation</p>
                <p>Audit logs for provisioning</p>
                <p>Student access through university license</p>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}