-- 013: Enterprise Audit Logs

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tenant_id uuid not null,
  action text not null,
  description text,
  ip_address text,
  user_agent text,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists idx_audit_logs_user on audit_logs(user_id);
create index if not exists idx_audit_logs_tenant on audit_logs(tenant_id);

alter table audit_logs enable row level security;

create policy "Admins can read tenant audit logs"
  on audit_logs for select
  using (
    exists (
      select 1 from profiles p
      where p.id = auth.uid()
        and p.institution_id = audit_logs.tenant_id
        and p.role in ('admin', 'super_admin')
    )
  );

-- Helper function to log actions
create or replace function log_activity(
  p_user_id uuid,
  p_tenant_id uuid,
  p_action text,
  p_description text,
  p_metadata jsonb default '{}'
) returns void as $$
begin
  insert into audit_logs (user_id, tenant_id, action, description, metadata)
  values (p_user_id, p_tenant_id, p_action, p_description, p_metadata);
end;
$$ language plpgsql security definer;
