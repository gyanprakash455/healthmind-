-- 021: Fix emotion_logs — ensure table exists with all required columns
-- Safe to run multiple times (uses IF NOT EXISTS / IF EXISTS guards)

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

create index if not exists idx_emotion_user_ts on emotion_logs(user_id, created_at desc);
create index if not exists idx_emotion_tenant_ts on emotion_logs(tenant_id, created_at desc);
create index if not exists idx_alert_status on emotion_alerts(status, severity);

alter table emotion_logs enable row level security;
alter table emotion_alerts enable row level security;

drop policy if exists "Users read own emotion logs" on emotion_logs;
drop policy if exists "Users insert own emotion logs" on emotion_logs;
drop policy if exists "Users read own alerts" on emotion_alerts;
drop policy if exists "Counselors read tenant alerts" on emotion_alerts;
drop policy if exists "Counselors ack alerts" on emotion_alerts;

create policy "Users read own emotion logs"
  on emotion_logs for select
  using (auth.uid() = user_id);

create policy "Users insert own emotion logs"
  on emotion_logs for insert
  with check (auth.uid() = user_id);

create policy "Users read own alerts"
  on emotion_alerts for select
  using (auth.uid() = user_id);

create policy "Counselors read tenant alerts"
  on emotion_alerts for select
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and p.institution_id = emotion_alerts.tenant_id
        and p.role in ('counselor', 'admin', 'super_admin')
    )
  );

create policy "Counselors ack alerts"
  on emotion_alerts for update
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and p.institution_id = emotion_alerts.tenant_id
        and p.role in ('counselor', 'admin', 'super_admin')
    )
  );
