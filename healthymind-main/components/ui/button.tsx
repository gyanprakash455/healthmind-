"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] disabled:pointer-events-none disabled:opacity-50 active:scale-95",
  {
    variants: {
      variant: {
        default: "bg-[linear-gradient(135deg,var(--brand),var(--brand-strong))] px-6 py-3 text-white shadow-[0_8px_20px_-6px_rgba(29,78,216,0.4)] hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-6px_rgba(29,78,216,0.6)] hover:brightness-110",
        secondary: "bg-white/90 px-6 py-3 text-[var(--foreground)] border border-[var(--border)] shadow-sm backdrop-blur-md hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md",
        outline: "border border-[var(--border)] bg-white/50 px-6 py-3 text-[var(--foreground)] backdrop-blur-sm hover:bg-white hover:-translate-y-0.5 hover:shadow-sm",
        ghost: "px-4 py-2 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-slate-100/60",
        danger: "bg-[var(--danger)] px-6 py-3 text-white shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:brightness-110 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-6px_rgba(239,68,68,0.6)]",
        link: "text-indigo-600 underline-offset-4 hover:underline"
      },
      size: {
        default: "",
        sm: "px-4 py-2 text-xs",
        lg: "px-8 py-3.5 text-base",
        icon: "h-10 w-10 flex items-center justify-center p-0"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }

  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
