"use client";

import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CheckoutButton } from "@/components/marketing/checkout-button";
import { INDIVIDUAL_PLANS } from "@/config/pricing";
import { CheckCircle2, Star, Zap, ShieldCheck, Building2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect } from "react";
import { Logger } from "@/lib/logger";

export default function PricingPage() {
  useEffect(() => {
    Logger.info("[Pricing] Page impression");
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <Reveal>
        <div className="mx-auto max-w-3xl text-center mb-16">
          <SectionHeading
            eyebrow="Student Pricing"
            title="Invest in your mental clarity and academic success."
            description="Choose the plan that fits your journey. From basic wellness tracking to advanced AI-powered emotional intelligence."
            align="center"
          />
        </div>
      </Reveal>

      <div className="grid items-stretch gap-8 lg:grid-cols-3">
        {INDIVIDUAL_PLANS.map((plan, index) => (
          <Reveal key={plan.slug} delay={index * 0.1} className="h-full">
            <Card className={`relative flex h-full flex-col overflow-hidden border-2 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${
              plan.highlighted 
                ? "border-indigo-500 shadow-xl shadow-indigo-100" 
                : "border-slate-100"
            }`}>
              {plan.highlighted && (
                <div className="absolute top-0 right-0">
                  <div className="bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-widest px-8 py-1 rotate-45 translate-x-8 translate-y-3 shadow-sm">
                    Most Popular
                  </div>
                </div>
              )}

              <div className="p-8 flex-1">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-2.5 rounded-xl ${
                    plan.slug === "starter" ? "bg-slate-100 text-slate-600" :
                    plan.slug === "pro" ? "bg-indigo-50 text-indigo-600" :
                    "bg-amber-50 text-amber-600"
                  }`}>
                    {plan.slug === "starter" ? <Zap className="size-5" /> :
                     plan.slug === "pro" ? <Star className="size-5" /> :
                     <ShieldCheck className="size-5" />}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                    <span className="text-slate-500 font-medium">/month</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-600 min-h-[3rem]">
                    {plan.description}
                  </p>
                </div>

                <div className="space-y-4 mb-8">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">What's included</p>
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 group">
                        <CheckCircle2 className={`size-5 mt-0.5 shrink-0 transition-colors ${
                          plan.highlighted ? "text-indigo-500" : "text-slate-300 group-hover:text-indigo-400"
                        }`} />
                        <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-8 pt-0 mt-auto">
                <CheckoutButton 
                  planSlug={plan.slug}
                  label={plan.ctaText}
                  variant={plan.highlighted ? "default" : "outline"}
                  className={plan.highlighted ? "bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200" : "border-slate-200 hover:bg-slate-50"}
                />
                
                <p className="mt-4 text-[10px] text-center text-slate-400 font-medium uppercase tracking-tight">
                  Secure Payment via Stripe • Cancel Anytime
                </p>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      <div className="mt-24 text-center">
        <Reveal delay={0.4}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-100 mb-6">
            <Building2 className="size-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Enterprise Solutions</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Represent a University?</h2>
          <p className="text-slate-600 mb-8 max-w-xl mx-auto">
            We offer specialized pricing for campus-wide rollouts, counselor dashboards, and institutional analytics.
          </p>
          <Button variant="link" asChild className="text-indigo-600 font-bold group">
            <Link href="/for-universities">
              View University Plans <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
