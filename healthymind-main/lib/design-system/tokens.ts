/**
 * MindCampus Enterprise Design Tokens
 * Standardized constants for platform-wide visual governance.
 */

export const SPACING = {
  xs: "0.25rem",  // 4px
  sm: "0.5rem",   // 8px
  md: "1rem",     // 16px
  lg: "1.5rem",   // 24px
  xl: "2rem",     // 32px
  "2xl": "3rem",  // 48px
  "3xl": "4rem",  // 64px
  "4xl": "6rem",  // 96px
};

export const RADIUS = {
  sm: "0.5rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.5rem",
  "2xl": "2rem",
  "3xl": "3rem",
  full: "9999px",
};

export const SHADOWS = {
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)",
};

export const TYPOGRAPHY = {
  h1: "text-6xl lg:text-8xl font-black tracking-tighter",
  h2: "text-4xl lg:text-6xl font-black tracking-tighter",
  h3: "text-2xl lg:text-3xl font-black tracking-tight",
  h4: "text-xl font-bold tracking-tight",
  label: "text-[10px] font-black uppercase tracking-[0.2em]",
  body: "text-base font-medium leading-relaxed",
  detail: "text-xs font-semibold uppercase tracking-widest",
};

export const GRID = {
  gap: "gap-8",
  cols: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};
