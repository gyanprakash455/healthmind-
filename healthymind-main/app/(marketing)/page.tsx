"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Route } from "next";
import { 
  ShieldCheck, 
  Users, 
  Activity, 
  BarChart3, 
  ArrowRight, 
  CheckCircle2, 
  PlayCircle,
  Building2,
  Lock,
  Globe
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useLoginModal } from "@/components/ui/login-modal-context";
import { RoiTracker } from "@/components/admin/roi-tracker";

export default function MarketingLandingPage() {
  const { openLoginModal } = useLoginModal();

  return (
    <div className="flex flex-col bg-white selection:bg-indigo-100">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-6 pt-20 pb-32 lg:pt-32 lg:pb-48 max-w-7xl mx-auto text-center relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-50/50 rounded-full blur-[120px] -z-10" />
          
          <Badge className="mb-6 bg-indigo-50 text-indigo-700 border-indigo-100 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest animate-bounce">
             The Enterprise Standard
          </Badge>
          
          <h1 className="text-5xl lg:text-7xl font-black tracking-tight text-slate-900 mb-8 max-w-4xl mx-auto leading-[1.1]">
            Scale Student Wellness with <span className="text-indigo-600">Predictive AI.</span>
          </h1>
          
          <p className="text-lg lg:text-xl text-slate-600 mb-12 max-w-2xl mx-auto leading-relaxed">
            The only multi-tenant platform for universities that detects risk before it becomes a crisis. Enterprise-grade security, RBAC, and seamless LMS integrations.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg" 
              asChild
              className="h-16 px-10 rounded-2xl text-lg font-bold bg-indigo-600 hover:bg-indigo-700 shadow-2xl shadow-indigo-200 group"
            >
              <Link href="/auth/sign-in?mode=signup" className="flex items-center">
                Start Free Trial <ArrowRight className="ml-2 size-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              asChild
              className="h-16 px-10 rounded-2xl text-lg font-bold border-slate-200 hover:bg-slate-50 gap-2"
            >
              <Link href="/auth/sign-in" className="flex items-center gap-2">
                <PlayCircle className="size-5" /> Book Demo
              </Link>
            </Button>
          </div>

          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale group-hover:grayscale-0 transition-all duration-700">
             <div className="flex items-center justify-center gap-2"><Building2 className="size-6" /><span className="font-bold tracking-tighter">STANFORD UNI</span></div>
             <div className="flex items-center justify-center gap-2"><Building2 className="size-6" /><span className="font-bold tracking-tighter">MIT HEALTH</span></div>
             <div className="flex items-center justify-center gap-2"><Building2 className="size-6" /><span className="font-bold tracking-tighter">OXFORD CARE</span></div>
             <div className="flex items-center justify-center gap-2"><Building2 className="size-6" /><span className="font-bold tracking-tighter">YALE WELLNESS</span></div>
          </div>
        </section>

        {/* ROI Calculator Preview */}
        <section id="roi" className="px-6 py-24 bg-slate-900 text-white overflow-hidden relative">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl lg:text-5xl font-black mb-6">Quantify the <span className="text-indigo-400">Impact.</span></h2>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Our AI-driven triage reduces counselor workload by 42% and detects high-risk students 14 days earlier than traditional reporting.
              </p>
              <div className="space-y-4">
                 {[
                   "98.4% Crisis Signal Accuracy",
                   "Reduction in dropout rates by 12%",
                   "Enterprise SLA & 24/7 Support",
                   "FERPA & HIPAA Compliant Data Hub"
                 ].map((feat, i) => (
                   <div key={i} className="flex items-center gap-3">
                      <CheckCircle2 className="size-5 text-emerald-400" />
                      <span className="font-semibold">{feat}</span>
                   </div>
                 ))}
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <RoiTracker students={15000} />
            </div>
          </div>
        </section>

        {/* Testimonials & Trust */}
        <section className="px-6 py-24 bg-slate-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_20%,rgba(79,70,229,0.03),transparent)]" />
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-emerald-50 text-emerald-700 border-emerald-100">Proven Success</Badge>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mb-6">Trusted by Student Affairs Leaders.</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-10 border-none shadow-xl shadow-slate-200/50 rounded-[40px] bg-white relative">
                <div className="absolute -top-4 -left-4 size-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-serif text-4xl">"</div>
                <p className="text-xl text-slate-700 leading-relaxed italic mb-8">
                  "MindCampus has fundamentally changed how our counseling center operates. We are no longer just waiting for students to walk through the door; we are reaching out to them when they need us most."
                </p>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">DA</div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg">Dr. Aris V.</h4>
                    <p className="text-sm text-slate-500 font-medium">Director of Student Wellness, Northfield University</p>
                  </div>
                </div>
              </Card>

              <Card className="p-10 border-none shadow-xl shadow-slate-200/50 rounded-[40px] bg-white relative">
                <div className="absolute -top-4 -left-4 size-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-serif text-4xl">"</div>
                <p className="text-xl text-slate-700 leading-relaxed italic mb-8">
                  "The AI triage accuracy is incredible. It identifies signals of distress in journals that we previously might have missed, allowing for immediate intervention. It's a literal lifesaver."
                </p>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500">SM</div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg">Sarah M.</h4>
                    <p className="text-sm text-slate-500 font-medium">Head Counselor, State College of Arts</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Security & Trust */}
        <section className="px-6 py-24 bg-white border-t border-slate-50">
           <div className="max-w-7xl mx-auto text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-black text-slate-900 mb-4">Enterprise-Grade Security</h2>
              <p className="text-slate-600">Built for the most demanding institutional requirements.</p>
           </div>
           <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
              {[
                { title: "Zero-Trust Architecture", desc: "Every API request is validated via strict RBAC and multi-tenant isolation.", icon: <Lock className="size-6 text-indigo-600" /> },
                { title: "Compliance Ready", desc: "Full audit trails, data export controls, and privacy-first data handling.", icon: <ShieldCheck className="size-6 text-indigo-600" /> },
                { title: "Global Infrastructure", desc: "Edge-ready platform with multi-region Supabase support and low-latency sync.", icon: <Globe className="size-6 text-indigo-600" /> }
              ].map((item, i) => (
                <div key={i} className="p-8 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                   <div className="size-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                      {item.icon}
                   </div>
                   <h3 className="font-bold text-xl mb-3 text-slate-900">{item.title}</h3>
                   <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
           </div>
        </section>
      </main>
    </div>
  );
}
