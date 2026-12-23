-- Phase 3: let a new doc start with an empty title.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. (Already included in schema.sql.)
alter table public.docs drop constraint if exists docs_title_check;
alter table public.docs add constraint docs_title_check check (char_length(title) <= 200);
alter table public.docs alter column title set default '';
