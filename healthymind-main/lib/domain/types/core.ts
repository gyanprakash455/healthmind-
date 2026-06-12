import type { Route } from "next";
import type { Role } from "@/lib/site";

/**
 * PHASE 8 — Enterprise Core Domain Types
 * Authoritative definitions for the platform's primary entities.
 * Governed via lib/domain/types/
 */

export type NavItem = {
  label: string;
  href: Route;
};

export type MarketingFeature = {
  title: string;
  description: string;
  icon: string;
};

export type MoodEntry = {
  id: string;
  mood: number;
  label: string;
  note?: string;
  created_at: string;
};

export type JournalEntry = {
  id: string;
  title: string;
  content: string;
  prompt?: string;
  tags: string[];
  created_at: string;
};

export type SupportRequest = {
  id: string;
  issue_type: string;
  urgency: "low" | "medium" | "high" | "urgent";
  status: "new" | "triaged" | "scheduled" | "closed";
  preferred_time?: string;
  notes?: string;
  created_at: string;
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  institution: string;
  institutionId?: string;
  profileCompleted: boolean;
  tenant_type?: "university" | "direct_consumer";
};

export type TenantPlan = {
  id: string;
  name: string;
  price: number;
  type: "university" | "direct_consumer";
  features: Record<string, any>;
  is_active: boolean;
};

export type Subscription = {
  id: string;
  institution_id: string;
  plan_id: string;
  status: "active" | "trialing" | "past_due" | "canceled" | "unpaid";
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
};

export type BillingProfile = {
  id: string;
  institution_id: string;
  stripe_customer_id?: string;
  billing_email?: string;
  address_line1?: string;
  address_city?: string;
  address_state?: string;
  address_postal_code?: string;
  address_country?: string;
};
