-- Patou Learning: live human customer support
-- Run this entire file in the Supabase SQL Editor for project mcsybdxscrneoqwiabas.

create table if not exists public.support_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Customer Support',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.support_conversations (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references auth.users(id) on delete cascade,
  learner_name text not null default 'Learner',
  learner_email text not null default '',
  subject text not null default 'Customer support',
  status text not null default 'open' check (status in ('open', 'pending', 'closed')),
  assigned_staff_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.support_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_role text not null check (sender_role in ('learner', 'staff')),
  body text not null check (char_length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index if not exists support_conversations_learner_updated_idx
  on public.support_conversations (learner_id, updated_at desc);
create index if not exists support_conversations_status_updated_idx
  on public.support_conversations (status, updated_at desc);
create index if not exists support_messages_conversation_created_idx
  on public.support_messages (conversation_id, created_at);

-- SECURITY DEFINER avoids recursive RLS checks when staff permissions are tested.
create or replace function public.is_patou_support_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.support_staff
    where user_id = (select auth.uid()) and active = true
  );
$$;

revoke all on function public.is_patou_support_staff() from public;
grant execute on function public.is_patou_support_staff() to authenticated;

alter table public.support_staff enable row level security;
alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;

grant select on public.support_staff to authenticated;
grant select, insert, update on public.support_conversations to authenticated;
grant select, insert on public.support_messages to authenticated;

drop policy if exists "Staff can read own support staff record" on public.support_staff;
create policy "Staff can read own support staff record"
on public.support_staff for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Learners and staff can read permitted conversations" on public.support_conversations;
create policy "Learners and staff can read permitted conversations"
on public.support_conversations for select to authenticated
using (learner_id = (select auth.uid()) or public.is_patou_support_staff());

drop policy if exists "Learners can open their own conversations" on public.support_conversations;
create policy "Learners can open their own conversations"
on public.support_conversations for insert to authenticated
with check (learner_id = (select auth.uid()));

drop policy if exists "Staff can update support conversations" on public.support_conversations;
create policy "Staff can update support conversations"
on public.support_conversations for update to authenticated
using (public.is_patou_support_staff())
with check (public.is_patou_support_staff());

drop policy if exists "Participants can read conversation messages" on public.support_messages;
create policy "Participants can read conversation messages"
on public.support_messages for select to authenticated
using (
  public.is_patou_support_staff()
  or exists (
    select 1 from public.support_conversations c
    where c.id = conversation_id and c.learner_id = (select auth.uid())
  )
);

drop policy if exists "Learners and staff can send permitted messages" on public.support_messages;
create policy "Learners and staff can send permitted messages"
on public.support_messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and (
    (sender_role = 'staff' and public.is_patou_support_staff())
    or (
      sender_role = 'learner'
      and exists (
        select 1 from public.support_conversations c
        where c.id = conversation_id and c.learner_id = (select auth.uid())
      )
    )
  )
);

-- Add chat tables to Supabase Realtime if they are not already published.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'support_messages'
  ) then
    alter publication supabase_realtime add table public.support_messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'support_conversations'
  ) then
    alter publication supabase_realtime add table public.support_conversations;
  end if;
end $$;

-- STAFF SETUP (run after creating the separate staff user in Authentication > Users):
-- Replace the email below with the staff account's exact email address.
-- This registers only that account for the private support dashboard.
-- insert into public.support_staff (user_id, display_name)
-- select id, 'Rose' from auth.users where lower(email) = lower('YOUR_STAFF_EMAIL');
