-- Phase 11: Database Enhancements

-- 1. users / profiles enhancement
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS current_plan text DEFAULT 'free',
ADD COLUMN IF NOT EXISTS entitlement_source text,
ADD COLUMN IF NOT EXISTS trial_ends_at timestamptz;

-- 2. Enhance existing subscriptions or create robust one
ALTER TABLE public.subscriptions
ADD COLUMN IF NOT EXISTS provider text,
ADD COLUMN IF NOT EXISTS renewal_at timestamptz;

-- 3. Tenant Contracts & Seat Assignments
CREATE TABLE IF NOT EXISTS public.tenant_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  total_seats integer NOT NULL DEFAULT 0,
  active_seats integer NOT NULL DEFAULT 0,
  contract_start timestamptz NOT NULL DEFAULT now(),
  contract_end timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seat_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_contract_id uuid NOT NULL REFERENCES public.tenant_contracts(id) ON DELETE CASCADE,
  assigned_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  active boolean NOT NULL DEFAULT true,
  UNIQUE(assigned_user_id)
);

CREATE INDEX IF NOT EXISTS idx_seat_assignments_user ON public.seat_assignments(assigned_user_id);
