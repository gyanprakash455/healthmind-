"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="hidden md:block">
      <ol className="flex items-center gap-2 text-xs text-[var(--muted)]">
        <li><Link href={"/dashboard" as Route}>Home</Link></li>
        {segments.map((segment, idx) => {
          const href = `/${segments.slice(0, idx + 1).join("/")}`;
          return (
            <li key={href} className="flex items-center gap-2">
              <span>/</span>
              <Link href={href as Route} className={idx === segments.length - 1 ? "font-semibold text-[var(--foreground)]" : ""}>
                {segment.replace(/-/g, " ")}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
