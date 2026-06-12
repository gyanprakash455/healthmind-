-- Phase 1: University Domain Auto-Claim & Identity
CREATE TABLE IF NOT EXISTS public.tenant_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  domain text UNIQUE NOT NULL,
  verified boolean DEFAULT false,
  auto_provision boolean DEFAULT false,
  sso_enforced boolean DEFAULT false
);

-- Phase 2: Advanced Seat Lifecycle
CREATE TYPE seat_state AS ENUM ('available', 'reserved', 'assigned', 'suspended', 'reclaimed', 'expired');

CREATE TABLE IF NOT EXISTS public.seat_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_contract_id uuid NOT NULL REFERENCES public.tenant_contracts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  state seat_state NOT NULL DEFAULT 'available',
  assigned_at timestamptz,
  expires_at timestamptz,
  UNIQUE(tenant_contract_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.seat_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seat_id uuid NOT NULL REFERENCES public.seat_inventory(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id),
  action text NOT NULL, -- e.g., 'provisioned', 'reclaimed_graduation', 'reclaimed_inactivity'
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Phase 3: University Procurement Workflow (CRM & Proposals)
CREATE TABLE IF NOT EXISTS public.proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.institutions(id),
  lead_email text NOT NULL,
  total_value numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'draft', -- draft, sent, viewed, signed, lost
  pdf_url text,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Phase 4: Identity Providers (SCIM/SSO)
CREATE TABLE IF NOT EXISTS public.sso_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  provider text NOT NULL,
  entity_id text,
  acs_url text,
  x509_cert text,
  active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.scim_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL
);

-- Indexes for scale
CREATE INDEX IF NOT EXISTS idx_seat_inventory_state ON public.seat_inventory(state, expires_at);
CREATE INDEX IF NOT EXISTS idx_tenant_domains_domain ON public.tenant_domains(domain);
