/**
 * DEFINITIVE PRICING CONFIGURATION
 * 
 * Single source of truth for:
 * 1. Plan Segments (Individual vs Institutional)
 * 2. Stripe Price Mappings
 * 3. Entitlement Tier Mappings
 * 4. Feature Access Definitions
 */

export type PricingTier = {
  slug: string;
  name: string;
  price: string;
  priceAmount: number;
  description: string;
  features: string[];
  entitlements: string[];
  stripePriceId?: string;
  ctaText: string;
  highlighted?: boolean;
};

export const INDIVIDUAL_PLANS: PricingTier[] = [
  {
    slug: "starter",
    name: "Starter",
    price: "₹20",
    priceAmount: 20,
    description: "Budget-friendly tools for wellness discovery.",
    features: [
      "Limited dashboard access",
      "Mood journal",
      "Daily wellness tracking",
      "Limited AI assistant usage (Daily cap)",
      "Basic emotional tracking",
      "Community access"
    ],
    entitlements: ["basic_mood_tracking", "limited_analytics", "limited_ai", "community_access"],
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID,
    ctaText: "Start Free Trial"
  },
  {
    slug: "pro",
    name: "Pro",
    price: "₹50",
    priceAmount: 50,
    description: "Advanced systems for active student daily optimization.",
    features: [
      "Everything in Starter",
      "Full student dashboard",
      "Advanced AI productivity assistant",
      "Habit & planner systems",
      "Advanced wellness analytics",
      "Academic optimization systems",
      "Enhanced realtime updates"
    ],
    entitlements: ["basic_mood_tracking", "expanded_analytics", "enhanced_ai", "premium_modules", "community_access", "ai_coach"],
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
    ctaText: "Upgrade to Pro",
    highlighted: true
  },
  {
    slug: "enterprise_student",
    name: "Enterprise Student",
    price: "₹100",
    priceAmount: 100,
    description: "Premium access for power users with predictive wellness.",
    features: [
      "Everything in Pro",
      "Counselor integrations",
      "Premium AI systems (Priority queue)",
      "Predictive wellness insights",
      "Advanced behavioral analytics",
      "Smart recommendation engine",
      "Priority triage queue"
    ],
    entitlements: ["basic_mood_tracking", "full_analytics", "premium_ai", "premium_modules", "community_access", "ai_coach", "priority_counselor"],
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_ENTERPRISE_STUDENT_PRICE_ID,
    ctaText: "Get Premium Access"
  }
];

export const UNIVERSITY_PLANS = [
  {
    slug: "starter_campus",
    name: "Starter Campus",
    price: "₹4,99,999",
    priceAmount: 499999,
    interval: "year",
    studentLimit: 2000,
    description: "Essential wellness infrastructure for smaller colleges and departments.",
    features: [
      "Up to 2,000 students",
      "Limited counselor seats (5)",
      "Standard analytics dashboard",
      "AI wellness systems",
      "FERPA compliant infrastructure",
      "Email support (24h SLA)",
      "Standard provisioning"
    ],
    entitlements: ["campus_analytics", "ai_wellness", "standard_support", "counselor_dashboard"],
    onboarding: "Self-serve with templates",
    deployment: "Cloud Multi-tenant",
    ctaText: "Start Pilot Program"
  },
  {
    slug: "growth_campus",
    name: "Growth Campus",
    price: "₹14,99,999",
    priceAmount: 1499999,
    interval: "year",
    studentLimit: 10000,
    description: "Advanced intervention and automation for mid-size institutions.",
    features: [
      "Up to 10,000 students",
      "Unlimited counselor seats",
      "Advanced behavioral analytics",
      "AI Triage & Risk Prioritization",
      "Realtime intervention systems",
      "LMS integration (Canvas/Blackboard)",
      "Priority onboarding (2 weeks)",
      "Quarterly ROI reviews"
    ],
    entitlements: ["advanced_analytics", "ai_triage", "priority_support", "lms_integration", "intervention_workflows"],
    onboarding: "Dedicated Success Manager",
    deployment: "Cloud Multi-tenant (Isolated DB)",
    ctaText: "Request Growth Demo",
    highlighted: true
  },
  {
    slug: "enterprise_university",
    name: "Enterprise University",
    price: "Custom",
    priceAmount: 0,
    interval: "year",
    studentLimit: -1, // Unlimited
    description: "Complete institutional-grade OS for massive university systems.",
    features: [
      "Unlimited students & staff",
      "Dedicated infrastructure option",
      "SSO/SAML (Okta/Azure AD)",
      "Custom branding & White-labeling",
      "Multi-campus federation",
      "Custom AI model fine-tuning",
      "Dedicated Technical Account Manager",
      "99.99% Uptime SLA",
      "Custom procurement support"
    ],
    entitlements: ["full_federation", "white_label", "sso_auth", "dedicated_infra", "custom_ai", "premium_sla"],
    onboarding: "White-glove implementation",
    deployment: "Single-tenant / Private Cloud",
    ctaText: "Talk to Sales"
  }
];

export const PLAN_FEATURES: Record<string, string[]> = {
  free: ["basic_mood_tracking", "community_access"],
  starter: INDIVIDUAL_PLANS.find(p => p.slug === "starter")?.entitlements || [],
  pro: INDIVIDUAL_PLANS.find(p => p.slug === "pro")?.entitlements || [],
  enterprise_student: INDIVIDUAL_PLANS.find(p => p.slug === "enterprise_student")?.entitlements || [],
  starter_campus: UNIVERSITY_PLANS.find(p => p.slug === "starter_campus")?.entitlements || [],
  growth_campus: UNIVERSITY_PLANS.find(p => p.slug === "growth_campus")?.entitlements || [],
  enterprise_university: UNIVERSITY_PLANS.find(p => p.slug === "enterprise_university")?.entitlements || [],
};
