-- Gym Buddy initial schema

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  fitness_goal text,
  sport_type text,
  equipment text[] default '{}',
  weekly_schedule jsonb default '{"mon":false,"tue":false,"wed":false,"thu":false,"fri":false,"sat":false,"sun":false}',
  gym_name text,
  gym_location text,
  onboarding_step int default 0 check (onboarding_step between 0 and 5),
  onboarding_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan jsonb not null,
  created_at timestamptz default now()
);

create table if not exists public.workout_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.workout_plans(id) on delete cascade,
  day_key text not null,
  exercise_id text not null,
  set_index int not null,
  completed boolean default false,
  completed_at timestamptz,
  unique (user_id, plan_id, day_key, exercise_id, set_index)
);

create table if not exists public.swipes (
  id uuid primary key default gen_random_uuid(),
  swiper_id uuid not null references auth.users(id) on delete cascade,
  swiped_id uuid not null references auth.users(id) on delete cascade,
  direction text not null check (direction in ('like', 'pass')),
  created_at timestamptz default now(),
  unique (swiper_id, swiped_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_a, user_b),
  check (user_a < user_b)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  content text,
  payload jsonb,
  message_type text default 'text' check (message_type in ('text', 'workout_plan')),
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_profiles (id, onboarding_step, onboarding_completed)
  values (new.id, 0, false)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Mutual match on like
create or replace function public.check_mutual_match()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  a uuid;
  b uuid;
begin
  if new.direction <> 'like' then
    return new;
  end if;

  if exists (
    select 1 from public.swipes
    where swiper_id = new.swiped_id
      and swiped_id = new.swiper_id
      and direction = 'like'
  ) then
    a := least(new.swiper_id, new.swiped_id);
    b := greatest(new.swiper_id, new.swiped_id);
    insert into public.matches (user_a, user_b)
    values (a, b)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_swipe_check_match on public.swipes;
create trigger on_swipe_check_match
  after insert on public.swipes
  for each row execute procedure public.check_mutual_match();

-- RLS
alter table public.user_profiles enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workout_progress enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;

-- user_profiles policies
create policy "Users can view own profile"
  on public.user_profiles for select using (auth.uid() = id);

create policy "Users can view completed profiles for discover"
  on public.user_profiles for select
  using (onboarding_completed = true);

create policy "Users can insert own profile"
  on public.user_profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.user_profiles for update using (auth.uid() = id);

-- workout_plans
create policy "Users manage own plans"
  on public.workout_plans for all using (auth.uid() = user_id);

-- workout_progress
create policy "Users manage own progress"
  on public.workout_progress for all using (auth.uid() = user_id);

-- swipes
create policy "Users insert own swipes"
  on public.swipes for insert with check (auth.uid() = swiper_id);

create policy "Users view own swipes"
  on public.swipes for select using (auth.uid() = swiper_id);

-- matches
create policy "Users view own matches"
  on public.matches for select
  using (auth.uid() = user_a or auth.uid() = user_b);

-- messages
create policy "Match participants can read messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

create policy "Match participants can send messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user_a = auth.uid() or m.user_b = auth.uid())
    )
  );

-- Realtime for messages
alter publication supabase_realtime add table public.messages;
