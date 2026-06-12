import Link from "next/link";
import { FOOTER_PLATFORM_LINKS, FOOTER_SAFETY_LINKS, FOOTER_CONTACT_LINKS } from "@/lib/navigation/marketing";


export function MarketingFooter() {
  return (
    <footer className="mx-auto mt-16 max-w-7xl px-4 pb-8 sm:mt-20 sm:px-6 sm:pb-10 lg:px-8">
      <div className="surface calm-ring rounded-[32px] border border-[var(--border)] px-6 py-10 md:px-8">
        <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.9fr]">
          <div className="space-y-3 text-center md:text-left">
            <h3 className="text-xl font-semibold text-[var(--brand-strong)]">MindCampus</h3>
            <p className="text-sm leading-7 text-[var(--muted)]">
              Student mental health support, campus resource routing, and safer AI-enabled guidance for higher education.
            </p>
          </div>
          <div className="space-y-3 text-center text-sm text-[var(--muted)] md:text-left">
            <p className="font-semibold text-[var(--foreground)]">Platform</p>
            <div className="flex flex-col gap-2">
              {FOOTER_PLATFORM_LINKS.map((link) => (
                <Link key={link.id} href={link.href as any}>{link.label}</Link>
              ))}
            </div>
          </div>
          <div className="space-y-3 text-center text-sm text-[var(--muted)] md:text-left">
            <p className="font-semibold text-[var(--foreground)]">Safety</p>
            <div className="flex flex-col gap-2">
              {FOOTER_SAFETY_LINKS.map((link) => (
                <Link key={link.id} href={link.href as any}>{link.label}</Link>
              ))}
            </div>
          </div>
          <div className="space-y-3 text-center text-sm text-[var(--muted)] md:text-left">
            <p className="font-semibold text-[var(--foreground)]">Contact</p>
            <div className="flex flex-col gap-2">
              {FOOTER_CONTACT_LINKS.map((link) => (
                <Link key={link.id} href={link.href as any}>{link.label}</Link>
              ))}
            </div>
            <p>support@mindcampus.example</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
