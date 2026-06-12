-- University roster import fields
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS email text,
ADD COLUMN IF NOT EXISTS student_id text,
ADD COLUMN IF NOT EXISTS year text,
ADD COLUMN IF NOT EXISTS counselor_name text;

CREATE INDEX IF NOT EXISTS idx_profiles_institution_email ON public.profiles(institution_id, email);
CREATE INDEX IF NOT EXISTS idx_profiles_institution_student_id ON public.profiles(institution_id, student_id);
