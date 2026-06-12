"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldPlus, Sparkles, Waves } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { useLoginModal } from "@/components/ui/login-modal-context";

const trustPoints = [
  "Crisis-aware AI support boundaries",
  "Multi-role workflows for campus teams",
  "Student-first journaling and mood tools"
];

export function Hero() {
  const { openLoginModal } = useLoginModal();

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24 relative">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-100 via-transparent to-sky-100/40 blur-3xl" />
      
      <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <Reveal className="space-y-8">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="border-[var(--border)] bg-white/70 text-[var(--brand-strong)] hover:bg-white">
              Built for Student Wellbeing
            </Badge>
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border)] bg-white/70 px-4 py-2 text-xs text-[var(--muted)] backdrop-blur-md">
              <Sparkles className="size-3.5 text-[var(--brand-strong)]" />
              Professional, safety-aware campus support
            </span>
          </div>

          <div className="space-y-6">
            <h1 className="joy-heading max-w-4xl text-balance text-5xl font-bold tracking-tight text-[var(--foreground)] sm:text-6xl md:text-7xl lg:text-[5rem] leading-[1.1]">
              A gentle mental-health experience for <span className="bg-gradient-to-r from-[var(--brand)] to-[var(--accent)] bg-clip-text text-transparent">modern campuses.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl">
              MindCampus gives students a calmer place to reflect and seek help while giving universities a cleaner operational system for support, safety, and follow-through.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Button size="lg" className="w-full sm:w-auto rounded-full px-8 cursor-pointer"
              onClick={openLoginModal}
            >
              <span className="w-full font-semibold">Get Started</span>
              <ArrowRight className="size-4 ml-2" />
            </Button>
            <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto rounded-full px-8 backdrop-blur-sm">
              <Link href="/contact" className="w-full">Book a Demo</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 pt-4">
            {trustPoints.map((point) => (
              <div key={point} className="rounded-[20px] border border-[var(--border)] bg-white/65 px-4 py-4 text-sm text-[var(--muted)] backdrop-blur-sm">
                <div className="mb-2 flex items-center gap-2 text-[var(--brand-strong)]">
                  <CheckCircle2 className="size-4" />
                  <span className="font-medium text-[var(--foreground)]">{point}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 rounded-[24px] border border-[var(--border)] bg-gradient-to-r from-[#e6f4f1] to-white/70 px-5 py-4 text-sm text-[var(--muted)] backdrop-blur-md">
            <ShieldPlus className="mt-0.5 size-5 text-[var(--brand)] shrink-0" />
            <p>
              MindCampus is a support and routing platform, not emergency care. Crisis guidance and escalation paths stay visible throughout the product.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="rounded-[32px]">
            <Card className="relative overflow-hidden p-1 rounded-[32px] border-[var(--border)] bg-white/70 backdrop-blur-2xl">
              <div className="pointer-events-none absolute -right-10 -top-10 flex size-40 items-center justify-center rounded-full bg-sky-200/60 text-sky-500 blur-2xl">
                <Waves className="size-14" />
              </div>

              <div className="grid gap-4 p-5 sm:p-7 z-10 relative">
                <div className="rounded-[28px] border border-[var(--border)] bg-gradient-to-br from-[#e7f6f3] via-white/90 to-[#eef4fc] p-5 sm:p-6 shadow-inner backdrop-blur-md">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-semibold text-[var(--brand-strong)] tracking-wide uppercase">Live Support Snapshot</p>
                    <span className="w-fit rounded-full border border-[var(--border)] bg-white/70 px-3 py-1 text-xs text-[var(--muted)] backdrop-blur-sm">Northfield pilot</span>
                  </div>
                  <div className="mt-5 space-y-4 text-sm">
                    <div className="ml-auto max-w-[85%] rounded-[24px] rounded-tr-sm border border-[var(--border)] bg-white/85 px-5 py-4 text-[var(--foreground)] shadow-sm backdrop-blur-md">
                      I&apos;m feeling behind and I can&apos;t tell if I&apos;m stressed or just shutting down.
                    </div>
                    <div className="max-w-[90%] rounded-[24px] rounded-tl-sm border border-[var(--border)] bg-gradient-to-r from-[#d8f0eb] to-[#edf7f5] px-5 py-4 text-[#1f3b3a] shadow-sm backdrop-blur-md">
                      That sounds exhausting. Let&apos;s slow it down together and separate what feels urgent from what feels loud. Would a 2-minute grounding exercise or a study-pressure plan help first?
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[24px] border border-[var(--border)] bg-white/70 p-6 backdrop-blur-sm">
                    <p className="text-sm text-[var(--muted)]">Today&apos;s mood</p>
                    <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">Hopeful</p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Check-ins and trends help students notice changes before things escalate.</p>
                  </div>
                  <div className="rounded-[24px] border border-[var(--border)] bg-white/70 p-6 backdrop-blur-sm">
                    <p className="text-sm text-[var(--muted)]">Support operations</p>
                    <p className="mt-2 text-3xl font-bold text-[var(--foreground)]">Triage ready</p>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Counselors and admins get cleaner workflows, risk visibility, and student context.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {[
                    ["24/7", "Student-facing support entrypoint"],
                    ["3 min", "Average first reflection flow"],
                    ["1 hub", "Resources, requests, and chat together"]
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-[20px] border border-[var(--border)] bg-white/70 px-5 py-5 text-center backdrop-blur-sm">
                      <p className="text-2xl font-bold text-[var(--brand-strong)]">{value}</p>
                      <p className="mt-2 text-xs font-medium leading-relaxed text-[var(--muted)] uppercase tracking-wider">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
