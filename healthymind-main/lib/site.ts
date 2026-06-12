import { env } from "@/lib/env";

export const siteConfig = {
  name: "MindCampus",
  description:
    "A student-first mental health and psychological support platform for higher education.",
  url: env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
};

export const roles = ["student", "counselor", "admin", "parent"] as const;

export type Role = (typeof roles)[number];
