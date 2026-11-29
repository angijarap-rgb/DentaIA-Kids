create function kids_private.is_professional(account_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users
    where id = account_id and email_confirmed_at is not null and is_anonymous is false
      and raw_app_meta_data ->> 'kids_role' = 'professional'
  );
$$;

create function kids_private.owns_profile(profile uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select kids_private.can_manage_family_profiles() and exists (
    select 1 from public.kids_family_profiles where id = profile and owner_id = (select auth.uid())
  );
$$;

create table public.kids_professional_access (
  profile_id uuid not null references public.kids_family_profiles(id) on delete cascade,
  professional_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, professional_id)
);
create index kids_professional_access_professional_idx on public.kids_professional_access (professional_id);

create function kids_private.can_review_profile(profile uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select kids_private.is_professional((select auth.uid())) and exists (
    select 1 from public.kids_professional_access where profile_id = profile and professional_id = (select auth.uid())
  );
$$;

create table public.kids_captures (
  id uuid primary key,
  profile_id uuid not null references public.kids_family_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  review_note text check (char_length(review_note) between 1 and 500),
  check ((reviewed_at is null) = (review_note is null)),
  check (reviewed_at is null or submitted_at is not null)
);
create index kids_captures_profile_idx on public.kids_captures (profile_id, created_at desc);

create table public.kids_tooth_history (
  id bigint generated always as identity primary key,
  profile_id uuid not null references public.kids_family_profiles(id) on delete cascade,
  professional_id uuid default auth.uid() references auth.users(id) on delete set null,
  tooth smallint not null check (tooth between 11 and 18 or tooth between 21 and 28
    or tooth between 31 and 38 or tooth between 41 and 48 or tooth between 51 and 55
    or tooth between 61 and 65 or tooth between 71 and 75 or tooth between 81 and 85),
  status text not null check (status in ('observation', 'reviewed', 'clear')),
  note text not null check (char_length(btrim(note)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index kids_tooth_history_profile_idx on public.kids_tooth_history (profile_id, created_at desc, id desc);

alter table public.kids_professional_access enable row level security;
alter table public.kids_captures enable row level security;
alter table public.kids_tooth_history enable row level security;
revoke all on public.kids_professional_access, public.kids_captures, public.kids_tooth_history from public, anon, authenticated;
grant select on public.kids_professional_access, public.kids_captures, public.kids_tooth_history to authenticated;
grant insert (id, profile_id) on public.kids_captures to authenticated;
grant insert (profile_id, tooth, status, note) on public.kids_tooth_history to authenticated;

create policy kids_family_profiles_read_shared on public.kids_family_profiles
  for select to authenticated using (kids_private.can_review_profile(id));
create policy kids_access_read on public.kids_professional_access
  for select to authenticated using (kids_private.owns_profile(profile_id)
    or (professional_id = (select auth.uid()) and kids_private.can_review_profile(profile_id)));
create policy kids_captures_read on public.kids_captures
  for select to authenticated using (kids_private.owns_profile(profile_id)
    or (submitted_at is not null and kids_private.can_review_profile(profile_id)));
create policy kids_captures_insert on public.kids_captures
  for insert to authenticated with check (kids_private.owns_profile(profile_id));
create policy kids_tooth_read on public.kids_tooth_history
  for select to authenticated using (kids_private.owns_profile(profile_id) or kids_private.can_review_profile(profile_id));
create policy kids_tooth_insert on public.kids_tooth_history
  for insert to authenticated with check (professional_id = (select auth.uid()) and kids_private.can_review_profile(profile_id));

create function public.kids_set_professional_access(profile uuid, professional uuid, enabled boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if profile is null or professional is null or enabled is null or not kids_private.owns_profile(profile) then
    raise insufficient_privilege using message = 'Profile access denied';
  end if;
  if enabled then
    if not kids_private.is_professional(professional) then
      raise check_violation using message = 'Professional code unavailable';
    end if;
    insert into public.kids_professional_access (profile_id, professional_id)
    values (profile, professional) on conflict do nothing;
  else
    delete from public.kids_professional_access where profile_id = profile and professional_id = professional;
  end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kids-qa-captures', 'kids-qa-captures', false, 8388608, array['image/jpeg','image/png','image/webp']);

create function kids_private.can_use_capture_object(object_name text, write_draft boolean)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.kids_captures as capture
    where capture.profile_id::text = split_part(object_name, '/', 1)
      and capture.id::text = split_part(object_name, '/', 2)
      and split_part(object_name, '/', 3) in ('front', 'right', 'left')
      and length(object_name) = 74 + length(split_part(object_name, '/', 3))
      and (
        (kids_private.owns_profile(capture.profile_id) and (not write_draft or capture.submitted_at is null))
        or (not write_draft and capture.submitted_at is not null and kids_private.can_review_profile(capture.profile_id))
      )
  );
$$;

create policy kids_objects_read on storage.objects for select to authenticated
  using (bucket_id = 'kids-qa-captures' and kids_private.can_use_capture_object(name, false));
create policy kids_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'kids-qa-captures' and kids_private.can_use_capture_object(name, true));
create policy kids_objects_update on storage.objects for update to authenticated
  using (bucket_id = 'kids-qa-captures' and kids_private.can_use_capture_object(name, true))
  with check (bucket_id = 'kids-qa-captures' and kids_private.can_use_capture_object(name, true));

create function public.kids_submit_capture(capture uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare assessment public.kids_captures%rowtype;
begin
  select * into assessment from public.kids_captures where id = capture for update;
  if not found or not kids_private.owns_profile(assessment.profile_id) then
    raise insufficient_privilege using message = 'Capture access denied';
  end if;
  if assessment.submitted_at is not null then return; end if;
  if (select count(*) from storage.objects
        where bucket_id = 'kids-qa-captures'
        and name in (assessment.profile_id::text || '/' || capture::text || '/front',
                     assessment.profile_id::text || '/' || capture::text || '/right',
                     assessment.profile_id::text || '/' || capture::text || '/left')) <> 3 then
    raise check_violation using message = 'Capture is incomplete';
  end if;
  update public.kids_captures set submitted_at = now() where id = capture;
end;
$$;

create function public.kids_review_capture(capture uuid, note text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if note is null or char_length(btrim(note)) not between 1 and 500 then
    raise check_violation using message = 'Invalid review note';
  end if;
  update public.kids_captures set reviewed_at = now(), reviewed_by = (select auth.uid()), review_note = btrim(note)
    where id = capture and submitted_at is not null and reviewed_at is null
      and kids_private.can_review_profile(profile_id);
  if not found then
    raise insufficient_privilege using message = 'Capture unavailable for review';
  end if;
end;
$$;

revoke all on function kids_private.is_professional(uuid), kids_private.owns_profile(uuid),
  kids_private.can_review_profile(uuid), kids_private.can_use_capture_object(text, boolean)
  from public, anon, authenticated;
grant execute on function kids_private.owns_profile(uuid), kids_private.can_review_profile(uuid),
  kids_private.can_use_capture_object(text, boolean) to authenticated;
revoke all on function public.kids_set_professional_access(uuid, uuid, boolean),
  public.kids_submit_capture(uuid), public.kids_review_capture(uuid, text) from public, anon, authenticated;
grant execute on function public.kids_set_professional_access(uuid, uuid, boolean),
  public.kids_submit_capture(uuid), public.kids_review_capture(uuid, text) to authenticated;
