-- Add auth_provider to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS auth_provider text;

COMMENT ON COLUMN public.profiles.auth_provider IS 'The authentication provider used by the user (email, google, facebook, etc.)';
