-- Migration 019: Security, Compliance & Data Safety
-- Adds security_audit_logs, consent_tracking, data_retention, failed_webhook_events

-- Security Audit Logs
CREATE TABLE IF NOT EXISTS public.security_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  user_id text, -- may be 'anonymous'
  tenant_id text,
  ip_address text NOT NULL,
  user_agent text,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_security_audit_event ON public.security_audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_user ON public.security_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_created ON public.security_audit_logs(created_at);

-- Failed Webhook Events (Stripe retry)
CREATE TABLE IF NOT EXISTS public.failed_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}',
  error text,
  retry_count integer NOT NULL DEFAULT 0,
  max_retries integer NOT NULL DEFAULT 5,
  next_retry_at timestamptz,
  status text NOT NULL CHECK (status IN ('pending', 'retrying', 'resolved', 'dead')) DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_failed_webhooks_status ON public.failed_webhook_events(status);

-- Consent Tracking (GDPR/CCPA)
CREATE TABLE IF NOT EXISTS public.consent_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tenant_id uuid NOT NULL,
  consent_type text NOT NULL, -- 'data_processing', 'marketing', 'analytics', 'ai_processing'
  granted boolean NOT NULL DEFAULT false,
  ip_address text,
  user_agent text,
  granted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_consent_user ON public.consent_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_type ON public.consent_logs(consent_type);

-- Data Retention Policies
CREATE TABLE IF NOT EXISTS public.data_retention_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  data_type text NOT NULL, -- 'mood_entries', 'journal_entries', 'chat_messages', 'audit_logs'
  retention_days integer NOT NULL DEFAULT 365,
  auto_delete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, data_type)
);

-- Real-time event persistence (replay support)
CREATE TABLE IF NOT EXISTS public.realtime_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  user_id uuid,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_realtime_tenant ON public.realtime_events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_realtime_created ON public.realtime_events(created_at);

-- Enable RLS on new tables
ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_retention_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.realtime_events ENABLE ROW LEVEL SECURITY;

-- RLS: Users can read own consent
CREATE POLICY "Users can read own consent" ON public.consent_logs
  FOR SELECT USING (user_id = auth.uid());

-- RLS: Admins can manage tenant retention policies
CREATE POLICY "Admins can manage retention policies" ON public.data_retention_policies
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.institution_id = data_retention_policies.tenant_id
        AND p.role IN ('admin', 'super_admin')
    )
  );

-- RLS: Realtime events scoped to tenant
CREATE POLICY "Tenant scoped realtime events" ON public.realtime_events
  FOR SELECT USING (
    tenant_id = (SELECT institution_id FROM public.profiles WHERE id = auth.uid() LIMIT 1)
  );
