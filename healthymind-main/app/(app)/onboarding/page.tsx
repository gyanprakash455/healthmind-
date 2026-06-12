"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { motion, AnimatePresence } from "framer-motion";
import { Building, Settings, ShieldCheck, CheckCircle2, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import { completeOnboardingAction } from "@/lib/auth/actions";

export default function OnboardingWizard() {
  const [step, setStep] = useState(1);

  const steps = [
    { id: 1, title: "Institution Profile", icon: Building },
    { id: 2, title: "Platform Settings", icon: Settings },
    { id: 3, title: "Compliance", icon: ShieldCheck },
    { id: 4, title: "Demo Experience", icon: Sparkles },
  ];

  return (
    <div className="max-w-3xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">University Setup Wizard</h1>
        <p className="mt-2 text-slate-500">Configure MindCampus for your campus in 4 easy steps.</p>
      </div>

      <div className="flex justify-between items-center mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2" />
        {steps.map((s) => (
          <div key={s.id} className="flex flex-col items-center gap-2 bg-[var(--background)] px-2">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${step >= s.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-400'} transition-all duration-300`}>
              {step > s.id ? <CheckCircle2 className="size-5" /> : <s.icon className="size-5" />}
            </div>
            <span className={`text-xs font-semibold ${step >= s.id ? 'text-indigo-900' : 'text-slate-400'}`}>{s.title}</span>
          </div>
        ))}
      </div>

      <Card className="p-8 relative overflow-hidden min-h-[450px] shadow-xl border-slate-200/60">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Building className="size-3" /> Step 1: Profile
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Institution Details</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>University Name</Label>
                  <Input placeholder="e.g. Stanford University" className="h-12 border-slate-200" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Student Population</Label>
                    <Input type="number" placeholder="e.g. 15000" className="h-12 border-slate-200" />
                  </div>
                  <div className="space-y-2">
                    <Label>Campus Type</Label>
                    <select className="flex h-12 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                      <option>Urban</option>
                      <option>Rural</option>
                      <option>Suburban</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Settings className="size-3" /> Step 2: Settings
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Platform Features</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-5 border border-slate-100 bg-slate-50/30 rounded-2xl transition-all hover:border-indigo-100">
                  <div>
                    <h4 className="font-semibold text-slate-900">Enable AI Journaling</h4>
                    <p className="text-sm text-slate-500">Allow students to use the generative AI prompt system.</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-5 border border-slate-100 bg-slate-50/30 rounded-2xl transition-all hover:border-indigo-100">
                  <div>
                    <h4 className="font-semibold text-slate-900">Auto-Escalate to Local PD</h4>
                    <p className="text-sm text-slate-500">Bypass counselor triage for high-risk text signals.</p>
                  </div>
                  <Switch />
                </div>
                <div className="space-y-2">
                  <Label>Custom Crisis Hotline</Label>
                  <Input placeholder="e.g. 1-800-273-8255" className="h-12 border-slate-200" />
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <ShieldCheck className="size-3" /> Step 3: Security
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Compliance & Data</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Data Residency Region</Label>
                  <select className="flex h-12 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm">
                    <option>US East (N. Virginia)</option>
                    <option>EU (Frankfurt) - GDPR Strict</option>
                  </select>
                </div>
                <div className="p-5 border border-rose-100 bg-rose-50/50 rounded-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-rose-900">HIPAA BAA Agreement</h4>
                      <p className="text-sm text-rose-800/80">Digitally sign the Business Associate Agreement.</p>
                    </div>
                    <Button variant="outline" className="border-rose-200 text-rose-700 bg-white shadow-sm hover:bg-rose-50">Sign BAA</Button>
                  </div>
                  <div className="text-[10px] text-rose-600/60 leading-relaxed">
                    By clicking "Sign BAA", you agree to the electronic signature terms and confirm authority to sign for your institution.
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Sparkles className="size-3" /> Step 4: Preview
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Seed Demo Experience</h2>
              <p className="text-slate-500">Get a fully populated environment immediately to see the platform's power.</p>
              
              <div className="grid gap-4">
                <div className="flex items-center justify-between p-5 border border-indigo-100 bg-indigo-50/30 rounded-2xl border-dashed">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                      <Users className="size-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900">Populate Mock Students</h4>
                      <p className="text-xs text-slate-500 italic">Recommended for first-time walkthroughs.</p>
                    </div>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="p-5 border border-slate-100 bg-slate-50/30 rounded-2xl flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                    ROI
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Include Historical ROI Data</h4>
                    <p className="text-xs text-slate-500">Seeds 6 months of trends into the analytics engine.</p>
                  </div>
                  <div className="ml-auto">
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl flex items-start gap-3 border border-emerald-100">
                <CheckCircle2 className="size-5 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <strong>Aha Moment Ahead:</strong> You will be redirected to the Counselor Dashboard where a "Critical Risk" alert is already waiting for your review.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-0 left-0 w-full p-6 border-t bg-slate-50/50 flex justify-between mt-8">
          <Button variant="ghost" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>Back</Button>
          {step < 4 ? (
            <Button onClick={() => setStep(step + 1)} className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[120px] shadow-md shadow-indigo-200">Continue</Button>
          ) : (
            <Button 
              onClick={async () => {
                await completeOnboardingAction();
              }}
              className="bg-indigo-900 hover:bg-black text-white gap-2 min-w-[160px] shadow-lg shadow-indigo-200"
            >
              <Sparkles className="size-4" /> Launch & Preview
            </Button>
          )}
        </div>
      </Card>
      
      <div className="mt-8 text-center text-xs text-slate-400">
        Estimated setup time: 1 minute 45 seconds
      </div>
    </div>
  );
}
