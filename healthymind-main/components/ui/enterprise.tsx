import React from "react";
import { cn } from "@/lib/utils";

/**
 * EnterpriseContainer
 * Standardized page container with consistent max-width and padding.
 */
export const EnterpriseContainer = ({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string 
}) => (
  <div className={cn("enterprise-container", className)}>
    {children}
  </div>
);

/**
 * EnterpriseCard
 * Standardized card component with consistent padding, radius, and shadow.
 */
export const EnterpriseCard = ({ 
  children, 
  className,
  variant = "white"
}: { 
  children: React.ReactNode; 
  className?: string;
  variant?: "white" | "dark" | "glass" | "gradient"
}) => {
  const variants = {
    white: "enterprise-card",
    dark: "enterprise-card dark-mode-override bg-slate-900 text-white border-none",
    glass: "glass-panel",
    gradient: "bg-gradient-to-br from-indigo-600 to-cyan-500 text-white border-none rounded-[var(--radius-enterprise)] p-8 shadow-2xl"
  };

  return (
    <div className={cn(
      variants[variant],
      variant !== "gradient" && "p-8",
      className
    )}>
      {children}
    </div>
  );
};

/**
 * EnterpriseGrid
 * Standardized grid layout with consistent gaps.
 */
export const EnterpriseGrid = ({ 
  children, 
  className,
  cols = 3
}: { 
  children: React.ReactNode; 
  className?: string;
  cols?: 1 | 2 | 3 | 4
}) => {
  const colMap = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
  };

  return (
    <div className={cn("dashboard-grid", colMap[cols], className)}>
      {children}
    </div>
  );
};

/**
 * EnterpriseHeading
 * Standardized typography for section headers.
 */
export const EnterpriseHeading = ({ 
  title, 
  subtitle, 
  badge,
  className 
}: { 
  title: string; 
  subtitle?: string; 
  badge?: string;
  className?: string 
}) => (
  <div className={cn("space-y-4 mb-8", className)}>
    <div className="flex items-center gap-3">
      <h3 className="h3 text-slate-900 dark:text-white mb-0">
        {title}
      </h3>
      {badge && (
        <span className="text-label px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
          {badge}
        </span>
      )}
    </div>
    {subtitle && (
      <p className="text-body max-w-2xl">
        {subtitle}
      </p>
    )}
  </div>
);
