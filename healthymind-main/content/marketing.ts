import type { MarketingFeature } from "@/types";

export const coreFeatures: MarketingFeature[] = [
  {
    title: "Supportive AI Conversations",
    description:
      "Offer students a warm, structured space for reflection, grounding, and next-step guidance with built-in safety boundaries.",
    icon: "MessageCircleHeart"
  },
  {
    title: "Mood + Journal Tracking",
    description:
      "Help students notice patterns over time and give counselors more context when a student requests support.",
    icon: "ChartLine"
  },
  {
    title: "University Resource Routing",
    description:
      "Surface campus-specific counseling, accessibility, emergency, and wellbeing resources exactly when they matter.",
    icon: "MapPinned"
  },
  {
    title: "Operational Dashboards",
    description:
      "Give counselors and administrators a calmer way to manage support queues, trends, and outreach priorities.",
    icon: "PanelsTopLeft"
  }
];

export const faqItems = [
  {
    question: "Is MindCampus a replacement for therapy or emergency care?",
    answer:
      "No. MindCampus is a support and routing platform. It helps students reflect, find resources, and request help, but it is not a substitute for licensed care or emergency response."
  },
  {
    question: "Can universities customize resources and safety content?",
    answer:
      "Yes. Each institution can manage branded resources, crisis contacts, policy text, and staff roles through the admin dashboard."
  },
  {
    question: "What happens if a student expresses immediate risk?",
    answer:
      "The chatbot exits routine support mode, displays urgent guidance, surfaces crisis resources, and logs a safety event for permitted follow-up workflows."
  },
  {
    question: "Does the platform support role-based access?",
    answer:
      "Yes. Students, counselors, admins, and super admins each see different data and tools with tenant-aware access controls."
  }
];
