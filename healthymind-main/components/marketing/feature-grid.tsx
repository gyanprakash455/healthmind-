import { Activity, BookHeart, ChartColumn, MessageCircleHeart, PanelsTopLeft, MapPinned } from "lucide-react";

import { coreFeatures } from "@/content/marketing";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const icons = {
  MessageCircleHeart,
  ChartLine: ChartColumn,
  MapPinned,
  PanelsTopLeft,
  Activity,
  BookHeart
};

export function FeatureGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Reveal>
        <SectionHeading
          eyebrow="Product Surface"
          title="Everything students need to check in, and everything teams need to follow through."
          description="MindCampus unifies self-guided support, institutional resources, and operational workflows in one experience."
          align="center"
        />
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {coreFeatures.map((feature, index) => {
          const Icon = icons[feature.icon as keyof typeof icons] ?? Activity;
          return (
            <Reveal key={feature.title} delay={index * 0.06}>
              <Card className="group h-full border-[var(--border)] bg-white/72 p-6 backdrop-blur-md">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[linear-gradient(135deg,#e8f4f2,#e8f0fa)] text-[var(--brand-strong)] shadow-[0_0_0_1px_rgba(255,255,255,0.3)]">
                  <Icon className="size-6" />
                </div>
                <div className="mt-5 inline-flex rounded-full border border-[var(--border)] bg-[#edf2fb] px-3 py-1 text-xs font-semibold tracking-wide text-[#6f86b8]">
                  0{index + 1}
                </div>
                <h3 className="mt-4 text-xl font-semibold text-[var(--foreground)]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{feature.description}</p>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
