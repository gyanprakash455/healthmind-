/**
 * apply-migration.mjs
 * Runs core DDL directly against Supabase using the service role key.
 * Usage: node scripts/apply-migration.mjs
 */
import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Manual .env.local parser (no dotenv dependency needed)
const envPath = resolve(__dirname, "../.env.local");
try {
  const envContent = readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    // Remove surrounding quotes
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
} catch (e) {
  console.error("❌ Could not read .env.local file at:", envPath);
  process.exit(1);
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false }
});

// The exact DDL we need — safe to re-run (CREATE TABLE IF NOT EXISTS)
const sql = `
-- 1. Create Institutions table
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz not null default now()
);

-- 2. Create Profiles table
create table if not exists public.profiles (
  id uuid primary key,
  institution_id uuid references public.institutions(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('student', 'counselor', 'admin', 'super_admin', 'tenant_admin', 'tenant_manager', 'super_admin')),
  auth_provider text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Enable RLS
alter table public.profiles enable row level security;

-- 4. Policies
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- 5. Ensure emotion_logs table exists with all required columns
create table if not exists emotion_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid not null default '00000000-0000-0000-0000-000000000000'::uuid,
  mood smallint not null check (mood between 0 and 100),
  stress smallint not null check (stress between 0 and 100),
  motivation smallint not null check (motivation between 0 and 100),
  energy smallint not null check (energy between 0 and 100),
  sleep smallint,
  sentiment smallint,
  engagement smallint,
  goal_score smallint,
  score smallint not null,
  confidence smallint not null default 0,
  label text not null,
  risk text not null,
  factors jsonb not null default '{}',
  created_at timestamptz default now()
);

-- Ensure emotion_alerts table exists
create table if not exists emotion_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid not null default '00000000-0000-0000-0000-000000000000'::uuid,
  severity text not null,
  vector text not null,
  reason text not null,
  status text default 'open',
  ack_by uuid,
  ack_at timestamptz,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_emotion_user_ts on emotion_logs(user_id, created_at desc);
create index if not exists idx_emotion_tenant_ts on emotion_logs(tenant_id, created_at desc);
create index if not exists idx_alert_status on emotion_alerts(status, severity);

-- Policies for emotion_logs
alter table emotion_logs enable row level security;
drop policy if exists "Users read own emotion logs" on emotion_logs;
create policy "Users read own emotion logs" on emotion_logs for select using (auth.uid() = user_id);

drop policy if exists "Users insert own emotion logs" on emotion_logs;
create policy "Users insert own emotion logs" on emotion_logs for insert with check (auth.uid() = user_id);
`;

console.log("🔗 Connecting to Supabase:", SUPABASE_URL);
console.log("📦 Applying core tables migration (institutions, profiles, emotion_logs)...\n");

const projectRef = SUPABASE_URL.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];

if (!projectRef) {
  console.error("❌ Could not extract project ref from SUPABASE_URL:", SUPABASE_URL);
  process.exit(1);
}

// Try the Management API first
let applied = false;

try {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ query: sql }),
    }
  );

  if (response.ok) {
    applied = true;
    console.log("✅ Migration applied successfully via Management API!");
  } else {
    const body = await response.text();
    console.warn("⚠️  Management API returned:", response.status, body.slice(0, 200));
  }
} catch (e) {
  console.warn("⚠️  Management API not reachable:", e.message);
}

// Fallback: try via PostgREST rpc
if (!applied) {
  try {
    const r2 = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SERVICE_KEY,
        "Authorization": `Bearer ${SERVICE_KEY}`,
      },
      body: JSON.stringify({ sql }),
    });

    if (r2.ok) {
      applied = true;
      console.log("✅ Migration applied successfully via PostgREST RPC!");
    }
  } catch (e) {
    // Silent fallback
  }
}

if (!applied) {
  console.error("\n❌ Could not apply migration automatically.");
  console.error("\n📋 Please run the following SQL manually in your Supabase SQL Editor:");
  console.error("   https://supabase.com/dashboard/project/" + projectRef + "/sql/new\n");
  console.error("─".repeat(60));
  console.log(sql);
  console.error("─".repeat(60));
  process.exit(1);
}

