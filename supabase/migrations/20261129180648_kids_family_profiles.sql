create schema if not exists kids_private;
revoke all on schema kids_private from public, anon, authenticated;
grant usage on schema kids_private to authenticated;

-- Consultar la cuenta vigente permite revocar el rol aunque todavía exista un JWT anterior.
create function kids_private.can_manage_family_profiles()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users as account
    where account.id = (select auth.uid())
      and account.email_confirmed_at is not null
      and account.is_anonymous is false
      and (not (coalesce(account.raw_app_meta_data, '{}'::jsonb) ? 'kids_role')
        or account.raw_app_meta_data ->> 'kids_role' = 'family')
  );
$$;

revoke all on function kids_private.can_manage_family_profiles() from public, anon, authenticated;
grant execute on function kids_private.can_manage_family_profiles() to authenticated;

create table public.kids_family_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  alias text not null check (alias = btrim(alias) and char_length(alias) between 2 and 40),
  age_group text not null check (age_group in ('0–5 años', '6–8 años', '9–12 años', '13–17 años')),
  created_at timestamptz not null default now()
);

create index kids_family_profiles_owner_created_idx on public.kids_family_profiles (owner_id, created_at, id);
alter table public.kids_family_profiles enable row level security;
revoke all on public.kids_family_profiles from public, anon, authenticated;
grant select on public.kids_family_profiles to authenticated;
grant insert (alias, age_group) on public.kids_family_profiles to authenticated;

create policy kids_family_profiles_read_own on public.kids_family_profiles
  for select to authenticated
  using (owner_id = (select auth.uid()) and (select kids_private.can_manage_family_profiles()));

create policy kids_family_profiles_create_own on public.kids_family_profiles
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select kids_private.can_manage_family_profiles()));
