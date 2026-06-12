-- 011: Unified Notification System

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null check (type in ('alert', 'reminder', 'system', 'goal', 'billing')),
  priority text not null check (priority in ('low', 'medium', 'high', 'critical')),
  read boolean default false,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index if not exists idx_notifications_user_unread on notifications(user_id) where read = false;

alter table notifications enable row level security;

create policy "Users can read own notifications"
  on notifications for select
  using (auth.uid() = user_id);

create policy "Users can update own notifications"
  on notifications for update
  using (auth.uid() = user_id);
