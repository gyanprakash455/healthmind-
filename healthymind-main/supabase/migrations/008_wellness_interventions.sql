-- Migration 008: Wellness Interventions & Exercise Module

CREATE TYPE risk_level AS ENUM ('low', 'moderate', 'high', 'critical');

CREATE TABLE IF NOT EXISTS public.exercise_library (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    risk_level risk_level NOT NULL,
    duration_minutes integer DEFAULT 5,
    media_type text, -- 'video', 'audio', 'text', 'interactive'
    video_url text,
    audio_url text,
    tenant_id uuid REFERENCES public.institutions(id) ON DELETE CASCADE, -- NULL means global
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_wellness_scores (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    risk_score integer NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
    calculated_risk_level risk_level NOT NULL,
    mood_score_avg numeric(4,2),
    stress_score_avg numeric(4,2),
    panic_events_count integer DEFAULT 0,
    journal_sentiment_score numeric(4,2),
    flags_count integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_exercise_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    tenant_id uuid NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    exercise_id uuid NOT NULL REFERENCES public.exercise_library(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'started', -- 'started', 'completed', 'abandoned'
    mood_before integer,
    mood_after integer,
    duration_spent_seconds integer,
    created_at timestamptz DEFAULT now(),
    completed_at timestamptz
);

-- Seed some initial global exercises
INSERT INTO public.exercise_library (title, description, category, risk_level, duration_minutes, media_type) VALUES
('Focus Breathing', 'A quick breathing exercise to reset your focus and improve concentration.', 'breathing', 'low', 2, 'interactive'),
('Gratitude Journaling', 'Write down three things you are grateful for today.', 'journaling', 'low', 5, 'text'),
('4-7-8 Breathing', 'Inhale for 4s, hold for 7s, exhale for 8s to calm the nervous system.', 'breathing', 'moderate', 3, 'interactive'),
('Progressive Muscle Relaxation', 'Release tension by systematically tensing and relaxing muscle groups.', 'relaxation', 'moderate', 10, 'audio'),
('Grounding 5-4-3-2-1', 'Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.', 'grounding', 'high', 3, 'interactive'),
('Emergency Breathing Timer', 'Follow the circle to slow down your breathing during high stress.', 'breathing', 'high', 2, 'interactive'),
('Safe Space Routine', 'Visualize your safe space and hold onto that feeling.', 'visualization', 'high', 5, 'audio'),
('Emergency Support Connect', 'Immediate steps to reach out to a professional or helpline.', 'crisis', 'critical', 1, 'text');

-- RLS
ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wellness_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_exercise_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view global and their tenant's exercises"
    ON public.exercise_library FOR SELECT
    USING (tenant_id IS NULL OR tenant_id IN (SELECT institution_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Users can manage their own exercise sessions"
    ON public.user_exercise_sessions FOR ALL
    USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own wellness scores"
    ON public.user_wellness_scores FOR SELECT
    USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_exercise_library_tenant ON public.exercise_library(tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_exercise_sessions_user ON public.user_exercise_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_wellness_scores_user ON public.user_wellness_scores(user_id, created_at DESC);
