-- 012: Gamification Layer

create table if not exists user_gamification (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp bigint default 0,
  level integer default 1,
  streak_days integer default 0,
  last_activity_at timestamptz default now(),
  badges jsonb default '[]',
  challenges_completed integer default 0,
  updated_at timestamptz default now()
);

alter table user_gamification enable row level security;

create policy "Users can read own gamification"
  on user_gamification for select
  using (auth.uid() = user_id);

-- Insert record on user creation could be added via trigger, but for now we'll handle in app logic
