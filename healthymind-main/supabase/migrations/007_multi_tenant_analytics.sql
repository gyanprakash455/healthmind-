-- Migration 007: Multi-Tenant Architecture & Analytics Enhancements

-- 1. Add new roles to profiles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('student', 'counselor', 'admin', 'tenant_admin', 'tenant_manager', 'super_admin'));

-- 2. Create Analytics Events table
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid REFERENCES public.institutions(id) ON DELETE CASCADE,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type text NOT NULL, -- e.g., 'login', 'resource_view', 'session_completed', 'mood_logged', 'assessment_completed'
    event_data jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now()
);

-- 3. Analytics scopes/views for role-based access
-- Students only see their own data
-- Counselors see assigned students
-- Tenant admins see all tenant data
-- Super admins see all platform data

-- We will enforce this via RLS
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own analytics events"
    ON public.analytics_events FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Tenant Admins can view all tenant analytics events"
    ON public.analytics_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND (role = 'admin' OR role = 'tenant_admin' OR role = 'tenant_manager')
            AND institution_id = analytics_events.tenant_id
        )
    );

CREATE POLICY "Super Admins can view all analytics events"
    ON public.analytics_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
            AND role = 'super_admin'
        )
    );

-- 4. Tenants and Plans
-- We map tenant_contracts to subscriptions
CREATE TABLE IF NOT EXISTS public.tenant_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    plan_tier text NOT NULL CHECK (plan_tier IN ('basic', 'pro', 'enterprise')),
    status text NOT NULL DEFAULT 'active',
    billing_cycle text CHECK (billing_cycle IN ('monthly', 'yearly')),
    current_period_start timestamptz,
    current_period_end timestamptz,
    seat_limit integer DEFAULT 100,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 5. Tenant Users mapping
-- For performance and clarity on multi-tenancy
CREATE TABLE IF NOT EXISTS public.tenant_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role text NOT NULL DEFAULT 'student',
    joined_at timestamptz DEFAULT now(),
    UNIQUE(tenant_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_analytics_events_tenant ON public.analytics_events(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user ON public.analytics_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tenant_subscriptions_tenant ON public.tenant_subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_users_tenant ON public.tenant_users(tenant_id, role);
