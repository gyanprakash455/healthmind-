import { ContactForm } from "@/components/forms/contact-form";
import { SectionHeading } from "@/components/ui/section-heading";

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionHeading eyebrow="Book a Demo" title="Show your campus what modern support can feel like." description="Share your goals, institution size, and support priorities. The form is wired with validation and ready for backend delivery." />
        <ContactForm />
      </div>
    </section>
  );
}
