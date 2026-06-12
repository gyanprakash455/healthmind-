-- Add type column to institutions to support direct consumers vs universities
ALTER TABLE public.institutions 
ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'university' 
CHECK (type IN ('university', 'direct_consumer'));

-- Create Tenant Plans Table
CREATE TABLE IF NOT EXISTS public.tenant_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric(10, 2) NOT NULL DEFAULT 0.00,
  type text NOT NULL CHECK (type IN ('university', 'direct_consumer')),
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES public.tenant_plans(id) ON DELETE RESTRICT,
  status text NOT NULL CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'unpaid')),
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create Billing Profiles Table
CREATE TABLE IF NOT EXISTS public.billing_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  stripe_customer_id text,
  billing_email text,
  address_line1 text,
  address_city text,
  address_state text,
  address_postal_code text,
  address_country text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(institution_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_institution ON public.subscriptions(institution_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_billing_profiles_institution ON public.billing_profiles(institution_id);
