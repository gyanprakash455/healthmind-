import { Badge } from "@/components/ui/badge";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = ""
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`space-y-5 ${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} ${className}`}>
      <div className={align === "center" ? "flex justify-center" : "flex"}>
        <Badge>{eyebrow}</Badge>
      </div>
      <h2 className="joy-heading text-balance text-3xl font-semibold tracking-tight text-[var(--foreground)] md:text-5xl">
        {title}
      </h2>
      <p className="text-base leading-8 text-[var(--muted)] sm:text-lg">{description}</p>
    </div>
  );
}
