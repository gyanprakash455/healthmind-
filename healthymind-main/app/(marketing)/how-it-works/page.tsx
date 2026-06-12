import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

const steps = [
  "Students sign in, complete onboarding, and choose how they want support to feel.",
  "They can check in daily through mood tracking, journaling, or a guided conversation with the chatbot.",
  "The platform surfaces trusted campus resources and allows direct support requests when students want human help.",
  "Counselors and admins manage queues, trends, and institutional settings from dedicated dashboards."
];

export default function HowItWorksPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="How It Works" title="From first check-in to the right next step." description="MindCampus helps students move from internal overwhelm to visible support pathways without making the experience feel clinical." />
      <div className="mt-10 grid gap-4">
        {steps.map((step, index) => (
          <Card key={step} className="flex gap-5 p-6">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-lg font-semibold text-white">{index + 1}</div>
            <p className="pt-2 text-sm leading-7 text-[var(--muted)]">{step}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
