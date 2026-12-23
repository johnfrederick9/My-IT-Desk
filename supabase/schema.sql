-- MyITDesk database: docs and commands, each row owned by one user.
-- Run once in Supabase: SQL Editor -> New query -> paste all of this -> Run.
-- Safe to run again: it only creates what is missing and replaces the policies.

-- ---------- docs (guides, troubleshooting, checklists, quick notes) ----------
create table if not exists public.docs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type       text not null check (type in ('guide', 'trouble', 'sop', 'note')),
  cat        text check (cat in ('network', 'windows', 'storage', 'hardware', 'email')),
  title      text not null default '' check (char_length(title) <= 200),
  tags       text[] not null default '{}' check (cardinality(tags) <= 20),
  body       text not null default '' check (char_length(body) <= 200000),
  pinned     boolean not null default false,
  viewed_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- commands (Command Prompt, PowerShell, Linux) ----------
create table if not exists public.commands (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null check (char_length(title) between 1 and 200),
  cat        text check (cat in ('network', 'windows', 'storage', 'hardware', 'email')),
  shell      text not null check (shell in ('cmd', 'ps', 'sh')),
  risk       text not null default 'read' check (risk in ('read', 'change')),
  code       text not null check (char_length(code) between 1 and 20000),
  pinned     boolean not null default false,
  viewed_at  timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Phase 3: a new doc may start with an empty title (older databases had a 1-character minimum).
alter table public.docs drop constraint if exists docs_title_check;
alter table public.docs add constraint docs_title_check check (char_length(title) <= 200);
alter table public.docs alter column title set default '';

create index if not exists docs_user_updated_idx on public.docs (user_id, updated_at desc);
create index if not exists commands_user_updated_idx on public.commands (user_id, updated_at desc);

-- Keep updated_at correct on every edit. Pinning or opening (pinned, viewed_at) is not an edit.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (to_jsonb(new) - 'pinned' - 'viewed_at' - 'updated_at')
     is distinct from (to_jsonb(old) - 'pinned' - 'viewed_at' - 'updated_at') then
    new.updated_at := now();
  else
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;

drop trigger if exists docs_set_updated_at on public.docs;
create trigger docs_set_updated_at before update on public.docs
  for each row execute function public.set_updated_at();

drop trigger if exists commands_set_updated_at on public.commands;
create trigger commands_set_updated_at before update on public.commands
  for each row execute function public.set_updated_at();

-- ---------- Row Level Security: you can only see and change your own rows ----------
alter table public.docs enable row level security;
alter table public.commands enable row level security;

-- Logged-out visitors get nothing at all.
revoke all on public.docs, public.commands from anon;

drop policy if exists "docs: read own" on public.docs;
drop policy if exists "docs: add own" on public.docs;
drop policy if exists "docs: edit own" on public.docs;
drop policy if exists "docs: delete own" on public.docs;
create policy "docs: read own"   on public.docs for select to authenticated using ((select auth.uid()) = user_id);
create policy "docs: add own"    on public.docs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "docs: edit own"   on public.docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "docs: delete own" on public.docs for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "commands: read own" on public.commands;
drop policy if exists "commands: add own" on public.commands;
drop policy if exists "commands: edit own" on public.commands;
drop policy if exists "commands: delete own" on public.commands;
create policy "commands: read own"   on public.commands for select to authenticated using ((select auth.uid()) = user_id);
create policy "commands: add own"    on public.commands for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "commands: edit own"   on public.commands for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "commands: delete own" on public.commands for delete to authenticated using ((select auth.uid()) = user_id);
