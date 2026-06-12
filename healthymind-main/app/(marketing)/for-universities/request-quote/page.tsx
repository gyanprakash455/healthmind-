"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BarChart3, Building2, CheckCircle2, ChevronLeft, ChevronRight, Globe, Lock, ShieldCheck, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { UniversityRosterImport } from "@/components/university/UniversityRosterImport";

const PLAN_OPTIONS = [
  { name: "Campus Starter", seats: 2000, description: "Essential rollout for smaller institutions." },
  { name: "Institutional Intelligence", seats: 10000, description: "Advanced analytics and provisioning for mid-size universities.", highlighted: true },
  { name: "University OS", seats: 50000, description: "Single-tenant rollout for large university systems." },
];

const STEPS = [
  { id: 1, title: "University Details", desc: "Identity & procurement intake" },
  { id: 2, title: "Subscription Selection", desc: "Plan and procurement details" },
  { id: 3, title: "Tenant Creation", desc: "Workspace activation and security" },
  { id: 4, title: "CSV Student Import", desc: "Roster validation and provisioning" },
];

export default function RequestQuotePage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [institutionName, setInstitutionName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [institutionSize, setInstitutionSize] = useState("Mid-size university");
  const [expectedStudents, setExpectedStudents] = useState("10000");
  const [department, setDepartment] = useState("Student Affairs");
  const [institutionDomain, setInstitutionDomain] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Institutional Intelligence");
  const [procurementDetails, setProcurementDetails] = useState("");

  const activePlan = PLAN_OPTIONS.find((plan) => plan.name === selectedPlan) ?? PLAN_OPTIONS[1];
  const seatLimit = useMemo(() => activePlan.seats, [activePlan]);

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 pt-28 pb-20 dark:bg-slate-950">
        <div className="container mx-auto px-6">
          <Card className="mx-auto max-w-4xl rounded-[3rem] border-none bg-white p-8 shadow-2xl dark:bg-slate-900 lg:p-14">
            <div className="flex size-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
              <CheckCircle2 className="size-8" />
            </div>
            <h1 className="mt-8 text-4xl font-black text-slate-900 dark:text-white lg:text-6xl">Institutional access request submitted.</h1>
            <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-slate-500">
              Your university onboarding package has been prepared for tenant activation, roster import, and student provisioning.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                { label: "Step 1", title: "Procurement review", desc: "Institutional contract and security review" },
                { label: "Step 2", title: "Tenant activation", desc: "University workspace and seat ledger" },
                { label: "Step 3", title: "CSV provisioning", desc: "Roster import and student onboarding" },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="text-[10px] font-black uppercase tracking-[0.24em] text-indigo-600">{item.label}</div>
                  <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{item.title}</div>
                  <div className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{item.desc}</div>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button size="lg" className="h-14 rounded-2xl bg-slate-900 px-8 font-black text-white hover:bg-slate-800" asChild>
                <Link href={"/tenant/onboarding" as Route}>Go to Tenant Activation</Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 rounded-2xl border-slate-200 px-8 font-black hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950" asChild>
                <Link href={"/for-universities" as Route}>Return to universities</Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20 dark:bg-slate-950 lg:pt-36">
      <div className="container mx-auto px-6">
        <div className="mb-16 max-w-3xl">
          <Badge className="mb-6 bg-indigo-100 text-indigo-700 border-none px-4 py-2 text-[10px] font-black uppercase tracking-[0.24em]">Institutional acquisition</Badge>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-6xl">Request institutional access for your university.</h1>
          <p className="mt-5 text-lg font-medium leading-relaxed text-slate-500">
            Complete the procurement intake, choose an institutional plan, create the tenant, and upload the student roster in one university-only onboarding flow.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {STEPS.map((item) => (
              <button
                key={item.id}
                onClick={() => setStep(item.id)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-3xl border p-4 text-left transition-all",
                  step === item.id
                    ? "border-indigo-200 bg-white shadow-sm dark:border-indigo-500/30 dark:bg-slate-900"
                    : "border-slate-100 bg-white/70 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                )}
              >
                <div className={cn("flex size-10 items-center justify-center rounded-2xl text-xs font-black", step >= item.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400 dark:bg-slate-800")}>{item.id}</div>
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white">{item.title}</div>
                  <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.desc}</div>
                </div>
              </button>
            ))}

            <Card className="rounded-[2rem] border-none bg-indigo-600 p-5 text-white shadow-xl">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-indigo-100">
                <ShieldCheck className="size-4" />
                University security
              </div>
              <p className="mt-3 text-sm text-indigo-100/90">Tenant isolation, secure onboarding tokens, seat allocation, and audit logs are enabled for this acquisition path.</p>
            </Card>
          </aside>

          <main className="space-y-6">
            <Card className="rounded-[3rem] border-none bg-white p-6 shadow-2xl dark:bg-slate-900 lg:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-8"
                >
                  {step === 1 && (
                    <div className="space-y-8">
                      <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">University details</h2>
                        <p className="mt-2 text-sm font-medium text-slate-500">Capture the institution identity, primary admin contact, and department ownership for the deployment.</p>
                      </div>

                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">University name</label>
                          <Input value={institutionName} onChange={(event) => setInstitutionName(event.target.value)} placeholder="Northfield University" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Admin email</label>
                          <Input value={adminEmail} onChange={(event) => setAdminEmail(event.target.value)} placeholder="admin@northfield.edu" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Institution size</label>
                          <Input value={institutionSize} onChange={(event) => setInstitutionSize(event.target.value)} placeholder="Large public university" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Expected students</label>
                          <Input value={expectedStudents} onChange={(event) => setExpectedStudents(event.target.value)} placeholder="10000" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Primary department</label>
                          <Input value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="Student Affairs" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Institution domain</label>
                          <Input value={institutionDomain} onChange={(event) => setInstitutionDomain(event.target.value.toLowerCase().replace(/^@/, ""))} placeholder="northfield.edu" className="h-12 rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-8">
                      <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Subscription selection</h2>
                        <p className="mt-2 text-sm font-medium text-slate-500">Pick the plan and include procurement notes for the university review.</p>
                      </div>

                      <div className="grid gap-4 lg:grid-cols-3">
                        {PLAN_OPTIONS.map((plan) => (
                          <button
                            key={plan.name}
                            onClick={() => setSelectedPlan(plan.name)}
                            className={cn(
                              "rounded-[2rem] border p-5 text-left transition-all",
                              selectedPlan === plan.name
                                ? "border-indigo-500 bg-indigo-50/40 shadow-sm dark:border-indigo-500/30 dark:bg-indigo-900/10"
                                : "border-slate-100 bg-white hover:border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700"
                            )}
                          >
                            {plan.highlighted ? <Badge className="mb-4 bg-indigo-600 text-white border-none px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]">Recommended</Badge> : <div className="mb-4 h-6" />}
                            <div className="text-xl font-black text-slate-900 dark:text-white">{plan.name}</div>
                            <div className="mt-2 text-sm text-slate-500">{plan.description}</div>
                            <div className="mt-4 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{plan.seats.toLocaleString()} seats</div>
                          </button>
                        ))}
                      </div>

                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Procurement details</label>
                          <Textarea value={procurementDetails} onChange={(event) => setProcurementDetails(event.target.value)} placeholder="Budget cycle, legal review notes, purchase order timelines, and security review requirements." className="min-h-[180px] rounded-2xl border-slate-200 dark:border-slate-800" />
                        </div>
                        <Card className="rounded-[2rem] border border-slate-100 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400"><BarChart3 className="size-4 text-indigo-600" /> Procurement snapshot</div>
                          <div className="mt-4 space-y-3 text-sm font-medium text-slate-500">
                            <p><span className="font-black text-slate-900 dark:text-white">Plan:</span> {selectedPlan}</p>
                            <p><span className="font-black text-slate-900 dark:text-white">Seat limit:</span> {seatLimit.toLocaleString()}</p>
                            <p><span className="font-black text-slate-900 dark:text-white">Admin email:</span> {adminEmail || "Pending"}</p>
                            <p><span className="font-black text-slate-900 dark:text-white">Domain:</span> {institutionDomain || "Pending"}</p>
                          </div>
                        </Card>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-8">
                      <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Tenant creation</h2>
                        <p className="mt-2 text-sm font-medium text-slate-500">Activate the dedicated university workspace before importing students.</p>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        {[
                          { label: "Institution", value: institutionName || "Pending" },
                          { label: "Plan", value: selectedPlan },
                          { label: "Seat limit", value: seatLimit.toLocaleString() },
                          { label: "Domain claim", value: institutionDomain || "Pending" },
                        ].map((item) => (
                          <div key={item.label} className="rounded-[2rem] border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                            <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
                            <div className="mt-2 text-lg font-black text-slate-900 dark:text-white">{item.value}</div>
                          </div>
                        ))}
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        {[
                          { title: "Tenant isolation", desc: "University-scoped data boundaries", icon: <ShieldCheck className="size-5" /> },
                          { title: "Secure tokens", desc: "Onboarding and import actions protected", icon: <Lock className="size-5" /> },
                          { title: "Seat ledger", desc: "Allocation and activation tracking", icon: <Users className="size-5" /> },
                        ].map((item) => (
                          <Card key={item.title} className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-slate-950">{item.icon}</div>
                            <div className="mt-4 text-lg font-black text-slate-900 dark:text-white">{item.title}</div>
                            <div className="mt-1 text-sm text-slate-500">{item.desc}</div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-8">
                      <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white">CSV student import</h2>
                        <p className="mt-2 text-sm font-medium text-slate-500">Validate the roster, enforce university domains, and provision student accounts from the university license.</p>
                      </div>

                      <UniversityRosterImport
                        institutionName={institutionName || "your university"}
                        seatLimit={seatLimit}
                        allowedDomains={institutionDomain ? [institutionDomain] : []}
                        importUrl="/api/for-universities/roster-import"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-8 dark:border-slate-800">
                <Button variant="ghost" className={cn("h-12 rounded-2xl px-5 font-black", step === 1 && "invisible")} onClick={() => setStep((current) => Math.max(current - 1, 1))}>
                  <ChevronLeft className="mr-2 size-4" /> Previous
                </Button>
                {step < 4 ? (
                  <Button className="h-12 rounded-2xl bg-indigo-600 px-6 font-black text-white hover:bg-indigo-700" onClick={() => setStep((current) => Math.min(current + 1, 4))}>
                    Continue <ChevronRight className="ml-2 size-4" />
                  </Button>
                ) : (
                  <Button className="h-14 rounded-2xl bg-slate-900 px-7 font-black text-white hover:bg-slate-800" onClick={() => setSubmitted(true)}>
                    Launch tenant activation <ArrowRight className="ml-2 size-5" />
                  </Button>
                )}
              </div>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                { title: "Access source", desc: "Students inherit access from the university license, not a personal subscription.", icon: <Sparkles className="size-4" /> },
                { title: "Provisioning safety", desc: "Domain checks, seat validation, duplicate detection, and audit logs remain active.", icon: <ShieldCheck className="size-4" /> },
              ].map((item) => (
                <Card key={item.title} className="rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                    {item.icon}
                    {item.title}
                  </div>
                  <p className="mt-3 text-sm text-slate-500">{item.desc}</p>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}