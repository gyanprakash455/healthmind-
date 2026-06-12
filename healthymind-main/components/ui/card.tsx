import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "surface rounded-[24px] border border-[var(--border)] shadow-[var(--shadow-soft)] transition-all duration-300 hover:shadow-[var(--shadow)] hover:-translate-y-1",
        className
      )}
      {...props}
    />
  );
}
