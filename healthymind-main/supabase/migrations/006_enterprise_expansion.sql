-- Phase 1: Subscriptions & Billing Enhancements
CREATE TABLE IF NOT EXISTS public.tenant_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_contract_id uuid NOT NULL REFERENCES public.tenant_contracts(id) ON DELETE CASCADE,
  addon_type text NOT NULL, -- 'extra_counselors', 'white_label', 'custom_sla', 'api'
  quantity integer DEFAULT 1,
  monthly_price numeric(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_contract_id uuid REFERENCES public.tenant_contracts(id),
  amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'draft', -- 'draft', 'open', 'paid', 'void', 'uncollectible'
  due_date timestamptz,
  paid_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  stripe_charge_id text,
  status text NOT NULL, -- 'succeeded', 'failed', 'pending'
  error_message text,
  attempted_at timestamptz DEFAULT now()
);

-- Phase 2: CRM & Entitlements Extension
CREATE TABLE IF NOT EXISTS public.crm_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.institutions(id),
  salesforce_id text UNIQUE,
  account_manager_id uuid REFERENCES public.profiles(id),
  health_score integer DEFAULT 100,
  arr numeric(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.renewals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_contract_id uuid NOT NULL REFERENCES public.tenant_contracts(id),
  renewal_date timestamptz NOT NULL,
  projected_arr numeric(10,2),
  probability_percent integer DEFAULT 50,
  status text DEFAULT 'upcoming', -- 'upcoming', 'won', 'lost', 'at_risk'
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  feature_key text NOT NULL, -- 'premium_planner', 'ai_coach', 'priority_counselor'
  source text NOT NULL, -- 'personal_paid', 'sponsored_seat', 'trial', 'free'
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, feature_key)
);

CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'student', -- 'student', 'counselor', 'admin'
  joined_at timestamptz DEFAULT now(),
  UNIQUE(user_id, tenant_id)
);

-- Scale Indexes
CREATE INDEX IF NOT EXISTS idx_entitlements_lookup ON public.entitlements(user_id, feature_key);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status, due_date);
CREATE INDEX IF NOT EXISTS idx_crm_health ON public.crm_accounts(health_score);
