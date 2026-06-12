-- Upgrade profiles with department and residence tracking for features 21-23
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS department TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS residence_type TEXT CHECK (residence_type IN ('hostel', 'day_scholar'));

-- Add index for campus analytics performance
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_dept ON profiles(institution_id, department);
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_residence ON profiles(institution_id, residence_type);
