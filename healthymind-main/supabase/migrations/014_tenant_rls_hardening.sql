-- Migration 014: Tenant RLS Hardening

-- Enable RLS on core tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counselor_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_flags ENABLE ROW LEVEL SECURITY;

-- Helper to get current user institution_id safely
CREATE OR REPLACE FUNCTION auth.user_institution_id() RETURNS uuid AS $$
  SELECT institution_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper to get current user role safely
CREATE OR REPLACE FUNCTION auth.user_role() RETURNS text AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- DROP ALL EXISTING POLICIES TO AVOID CONFLICTS (Optional, but good practice if redefining)
-- We will just DROP IF EXISTS for common names if needed, but since we are hardening, we assume they might not be strict.

-- ==========================================
-- PROFILES
-- ==========================================
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Counselors and Admins can read profiles in same institution" ON public.profiles;
CREATE POLICY "Counselors and Admins can read profiles in same institution" ON public.profiles FOR SELECT
USING (
  institution_id = auth.user_institution_id() AND
  auth.user_role() IN ('counselor', 'admin', 'tenant_admin', 'tenant_manager', 'super_admin')
);

DROP POLICY IF EXISTS "Users can update own basic info" ON public.profiles;
CREATE POLICY "Users can update own basic info" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- ==========================================
-- MOOD ENTRIES
-- ==========================================
DROP POLICY IF EXISTS "Users can manage own mood" ON public.mood_entries;
CREATE POLICY "Users can manage own mood" ON public.mood_entries FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Counselors/Admins can view institution mood" ON public.mood_entries;
CREATE POLICY "Counselors/Admins can view institution mood" ON public.mood_entries FOR SELECT 
USING (
  institution_id = auth.user_institution_id() AND
  auth.user_role() IN ('counselor', 'admin', 'tenant_admin', 'super_admin')
);

-- ==========================================
-- JOURNAL ENTRIES
-- ==========================================
DROP POLICY IF EXISTS "Users can manage own journal" ON public.journal_entries;
CREATE POLICY "Users can manage own journal" ON public.journal_entries FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Counselors/Admins can view institution journals" ON public.journal_entries;
CREATE POLICY "Counselors/Admins can view institution journals" ON public.journal_entries FOR SELECT 
USING (
  institution_id = auth.user_institution_id() AND
  auth.user_role() IN ('counselor', 'admin', 'super_admin')
);

-- ==========================================
-- CHAT SESSIONS & MESSAGES
-- ==========================================
DROP POLICY IF EXISTS "Users can manage own chats" ON public.chat_sessions;
CREATE POLICY "Users can manage own chats" ON public.chat_sessions FOR ALL USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own chat messages" ON public.chat_messages;
CREATE POLICY "Users can manage own chat messages" ON public.chat_messages FOR ALL 
USING (
  EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = session_id AND s.user_id = auth.uid())
);

-- ==========================================
-- SUPPORT REQUESTS
-- ==========================================
DROP POLICY IF EXISTS "Students can view own support requests" ON public.support_requests;
CREATE POLICY "Students can view own support requests" ON public.support_requests FOR SELECT USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Students can create own support requests" ON public.support_requests;
CREATE POLICY "Students can create own support requests" ON public.support_requests FOR INSERT WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Counselors/Admins can view/manage institution requests" ON public.support_requests;
CREATE POLICY "Counselors/Admins can view/manage institution requests" ON public.support_requests FOR ALL 
USING (
  institution_id = auth.user_institution_id() AND
  auth.user_role() IN ('counselor', 'admin', 'super_admin')
);

-- ==========================================
-- RISK FLAGS
-- ==========================================
DROP POLICY IF EXISTS "Users can view own flags" ON public.risk_flags;
CREATE POLICY "Users can view own flags" ON public.risk_flags FOR SELECT USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Counselors/Admins can view/manage institution flags" ON public.risk_flags;
CREATE POLICY "Counselors/Admins can view/manage institution flags" ON public.risk_flags FOR ALL 
USING (
  institution_id = auth.user_institution_id() AND
  auth.user_role() IN ('counselor', 'admin', 'super_admin')
);
