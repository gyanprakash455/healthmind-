import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

const sections = {
  Students: ["Mood tracking", "Private journaling", "Guided AI support", "Resource discovery", "Counselor support requests"],
  Counselors: ["Triage queue", "Context-rich referrals", "Follow-up notes", "Flag review", "Appointment workflow"],
  Admins: ["Tenant settings", "Resource management", "Engagement analytics", "Safety logs", "Role management"]
};

export default function FeaturesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Features" title="A full campus support system, not just a chatbot." description="Every layer is designed to reduce friction for students while improving visibility and coordination for staff." />
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {Object.entries(sections).map(([title, items]) => (
          <Card key={title} className="p-6">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-[var(--muted)]">
              {items.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
