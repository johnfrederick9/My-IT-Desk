-- MyITDesk phase 5: pinning a doc or command, or opening it, is not an edit.
-- Before this, any change (even a pin) moved "Last edited" to now.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run. Safe to run again.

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
