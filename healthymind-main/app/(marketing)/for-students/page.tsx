import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

export default function ForStudentsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="For Students" title="Support that meets you before things boil over." description="Use MindCampus to reflect, steady yourself, and find campus help without having to figure everything out alone." />
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {["Chat with a supportive AI guide", "Track your mood over time", "Write private journal entries", "Find resources for anxiety, burnout, sleep, and exam stress"].map((item) => (
          <Card key={item} className="p-6 text-sm leading-7 text-[var(--muted)]">
            <p className="font-semibold text-[var(--foreground)]">{item}</p>
            <p className="mt-3">Designed to help you make sense of what you’re feeling and take a realistic next step.</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
