import React from "react";
import {
  Zap,
  Activity,
  ShieldCheck,
  Globe,
  Users,
  BarChart3,
  Database,
  Briefcase,
  FileText,
  Lock,
  Sparkles
} from "lucide-react";
import type { Route } from "next";
import type { NavGroup, NavItem } from "./types";
import { dedupeNavItems } from "./dedupe";

export const rawPlatformItems: NavItem[] = [
  { id: "platform-ai-engine", label: "Predictive AI Engine", description: "Real-time risk detection and triage.", icon: <Zap className="size-5" />, href: "/features" as Route },
  { id: "platform-dashboard", label: "Operational Dashboard", description: "Command center for counseling teams.", icon: <Activity className="size-5" />, href: "/admin" as Route },
  { id: "platform-security", label: "Institutional Security", description: "SOC2, FERPA & HIPAA compliance.", icon: <ShieldCheck className="size-5" />, href: "/enterprise/security" as Route },
  { id: "platform-global-edge", label: "Global Edge Network", description: "Multi-region deployment architecture.", icon: <Globe className="size-5" />, href: "/how-it-works" as Route }
];

export const rawSolutionsItems: NavItem[] = [
  { id: "solutions-pricing", label: "University Plans", description: "Scale from starter to enterprise campus.", icon: <Database className="size-5" />, href: "/pricing" as Route },
  { id: "solutions-pilot", label: "Institutional Pilot", description: "Start with a 30-day sandbox trial.", icon: <Briefcase className="size-5" />, href: "/for-universities/pilot" as Route }
];

export const rawResourcesItems: NavItem[] = [
  { id: "resources-roi", label: "Campus ROI Tool", description: "Calculate your institutional savings.", icon: <FileText className="size-5" />, href: "/for-universities/roi" as Route },
  { id: "resources-security", label: "Security Whitepaper", description: "Deep dive into our architecture.", icon: <Lock className="size-5" />, href: "/enterprise/security-whitepaper" as Route },
  { id: "resources-support", label: "Support Center", description: "24/7 technical and clinical support.", icon: <Sparkles className="size-5" />, href: "/faq" as Route }
];

export const MEGA_MENUS: Record<string, NavGroup> = {
  platform: {
    id: "group-platform",
    label: "Platform",
    items: dedupeNavItems(rawPlatformItems)
  },
  solutions: {
    id: "group-solutions",
    label: "Universities",
    items: dedupeNavItems(rawSolutionsItems)
  },
  resources: {
    id: "group-resources",
    label: "Resources",
    items: dedupeNavItems(rawResourcesItems)
  }
};

export const FOOTER_PLATFORM_LINKS: NavItem[] = dedupeNavItems([
  { id: "footer-platform-features", label: "Features", href: "/features" as Route },
  { id: "footer-platform-pricing", label: "Pricing", href: "/pricing" as Route },
  { id: "footer-platform-universities", label: "For Universities", href: "/for-universities" as Route }
]);

export const FOOTER_SAFETY_LINKS: NavItem[] = dedupeNavItems([
  { id: "footer-safety-crisis", label: "Safety & Crisis", href: "/safety" as Route },
  { id: "footer-safety-privacy", label: "Privacy", href: "/privacy" as Route },
  { id: "footer-safety-terms", label: "Terms", href: "/terms" as Route }
]);

export const FOOTER_CONTACT_LINKS: NavItem[] = dedupeNavItems([
  { id: "footer-contact-demo", label: "Book a Demo", href: "/contact" as Route },
  { id: "footer-contact-faq", label: "FAQ", href: "/faq" as Route }
]);
