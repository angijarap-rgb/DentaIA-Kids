alter table public.kids_captures
  add column storage_consent_at timestamptz,
  add column storage_consent_by uuid references auth.users(id) on delete set null,
  add column storage_consent_version text,
  add constraint kids_captures_storage_consent_check check (
    (storage_consent_at is null and storage_consent_by is null and storage_consent_version is null)
    or (storage_consent_at is not null and submitted_at is not null and storage_consent_version is not null)
  );

comment on column public.kids_captures.storage_consent_version is
  'Version of the tutor acknowledgement for private storage of synthetic photos. Null means no recorded acknowledgement.';

create function public.kids_submit_capture_with_consent(capture uuid, storage_consent boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  assessment public.kids_captures%rowtype;
begin
  if storage_consent is distinct from true then
    raise check_violation using message = 'Storage consent is required';
  end if;

  select * into assessment from public.kids_captures where id = capture for update;
  if not found or not kids_private.owns_profile(assessment.profile_id) then
    raise insufficient_privilege using message = 'Capture access denied';
  end if;
  if assessment.submitted_at is not null then return; end if;

  perform public.kids_submit_capture(capture);
  update public.kids_captures
    set storage_consent_at = now(),
        storage_consent_by = (select auth.uid()),
        storage_consent_version = 'kids-qa-storage-v1'
    where id = capture;
end;
$$;

revoke all on function public.kids_submit_capture_with_consent(uuid, boolean) from public, anon, authenticated;
grant execute on function public.kids_submit_capture_with_consent(uuid, boolean) to authenticated;
