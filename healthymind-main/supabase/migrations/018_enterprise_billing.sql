-- Enterprise Billing Extension
-- Adds stripe_events for webhook idempotency, invoices, and payments tables.

-- Stripe Events (Idempotency)
CREATE TABLE IF NOT EXISTS public.stripe_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  payload jsonb DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_stripe_events_event_id ON public.stripe_events(event_id);

-- Add Stripe subscription ID to subscriptions table
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS stripe_price_id text,
  ADD COLUMN IF NOT EXISTS quantity integer DEFAULT 1;

-- Invoices Table
CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  stripe_invoice_id text UNIQUE,
  amount_due numeric(10, 2) NOT NULL DEFAULT 0.00,
  amount_paid numeric(10, 2) NOT NULL DEFAULT 0.00,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
  invoice_url text,
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_invoices_institution ON public.invoices(institution_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);

-- Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE SET NULL,
  stripe_payment_intent_id text UNIQUE,
  amount numeric(10, 2) NOT NULL,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
  payment_method text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payments_institution ON public.payments(institution_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- AI Inference Logs (Model Versioning)
CREATE TABLE IF NOT EXISTS public.ai_inference_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id text NOT NULL,
  user_id uuid NOT NULL,
  tenant_id uuid NOT NULL,
  model_name text NOT NULL,
  model_version text NOT NULL,
  provider text NOT NULL DEFAULT 'openai',
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  total_tokens integer NOT NULL DEFAULT 0,
  latency_ms integer,
  success boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ai_inference_user ON public.ai_inference_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_inference_tenant ON public.ai_inference_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_ai_inference_created ON public.ai_inference_logs(created_at);

-- Performance Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON public.users(institution_id);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at);
