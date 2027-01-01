-- Run this once in Supabase Dashboard → SQL Editor → New query.
create table if not exists public.learner_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  answered integer not null default 0 check (answered >= 0),
  correct integer not null default 0 check (correct >= 0 and correct <= answered),
  updated_at timestamptz not null default now()
);

alter table public.learner_progress enable row level security;

drop policy if exists "Learners can view their own progress" on public.learner_progress;
create policy "Learners can view their own progress"
on public.learner_progress for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Learners can insert their own progress" on public.learner_progress;
create policy "Learners can insert their own progress"
on public.learner_progress for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Learners can update their own progress" on public.learner_progress;
create policy "Learners can update their own progress"
on public.learner_progress for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

grant select, insert, update on public.learner_progress to authenticated;
