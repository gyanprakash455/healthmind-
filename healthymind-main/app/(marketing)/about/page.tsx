import { SectionHeading } from "@/components/ui/section-heading";

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="About" title="MindCampus exists to make mental health support easier to reach on campus." description="The platform is designed around a simple belief: students deserve a calmer, more human digital starting point when they need support." />
    </section>
  );
}
