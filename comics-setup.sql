-- Pull List (thatonedrawer.com/comics/): one row per comic on a list, private to each account.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Uses the same Supabase project as the Recipe Box, the Study and the Library. Touches no other tables.

create table if not exists public.comic_list (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.comic_list enable row level security;

drop policy if exists "comics: own list" on public.comic_list;
create policy "comics: own list" on public.comic_list
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.comic_list from anon;
grant select, insert, update, delete on public.comic_list to authenticated;
