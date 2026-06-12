-- Migration 016: Risk Indexes for Predictive Engine Time-Series Queries

-- Ensure fast lookup for a user's recent mood entries
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_time 
ON public.mood_entries(user_id, created_at DESC);

-- Ensure fast lookup for a user's recent analytics events (engagement)
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_time 
ON public.analytics_events(user_id, created_at DESC);

-- Ensure fast lookup for a user's recent assessments
-- Assuming we might query risk_assessments historically for the trend
CREATE TABLE IF NOT EXISTS public.risk_assessments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    score numeric NOT NULL,
    level text NOT NULL,
    correlation_id text,
    source text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_risk_assessments_user_time 
ON public.risk_assessments(user_id, created_at DESC);

-- RLS for risk_assessments
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assessments" ON public.risk_assessments FOR SELECT USING (user_id = auth.uid());
