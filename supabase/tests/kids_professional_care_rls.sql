begin;

insert into auth.users (id, email_confirmed_at, raw_app_meta_data) values
  ('11111111-1111-4111-8111-111111111111', now(), '{}'),
  ('22222222-2222-4222-8222-222222222222', now(), '{}'),
  ('33333333-3333-4333-8333-333333333333', now(), '{"kids_role":"professional"}');

insert into public.kids_family_profiles (id, owner_id, alias, age_group) values
  ('77777777-7777-4777-8777-777777777777', '11111111-1111-4111-8111-111111111111', 'Perfil prueba', '6–8 años');

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
insert into public.kids_captures (id, profile_id) values ('88888888-8888-4888-8888-888888888888', '77777777-7777-4777-8777-777777777777');

do $$
begin
  begin
    perform public.kids_submit_capture_with_consent('88888888-8888-4888-8888-888888888888', true);
    raise exception 'An incomplete capture got submitted';
  exception when check_violation then null;
  end;
  begin
    perform public.kids_set_professional_access('77777777-7777-4777-8777-777777777777', '22222222-2222-4222-8222-222222222222', true);
    raise exception 'An unverified professional was accepted';
  exception when check_violation then null;
  end;
  begin
    insert into storage.objects (bucket_id, name)
      values ('kids-qa-captures', '77777777-7777-4777-8777-777777777777/88888888-8888-4888-8888-888888888888/nope');
    raise exception 'Arbitrary upload path was accepted';
  exception when insufficient_privilege then null;
  end;
end;
$$;

insert into storage.objects (bucket_id, name)
select 'kids-qa-captures', '77777777-7777-4777-8777-777777777777/88888888-8888-4888-8888-888888888888/' || view_name
from unnest(array['front', 'right', 'left']) as view_name;

select public.kids_set_professional_access('77777777-7777-4777-8777-777777777777', '33333333-3333-4333-8333-333333333333', true);
select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', true);
do $$
begin
  if (select count(*) from public.kids_family_profiles) <> 1
      or exists (select from public.kids_captures) or exists (select from storage.objects) then
    raise exception 'Shared profile scope or draft isolation failed';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
update storage.objects set name = name where split_part(name, '/', 3) = 'front';
do $$
begin
  begin
    perform public.kids_submit_capture_with_consent('88888888-8888-4888-8888-888888888888', false);
    raise exception 'Capture submitted without acknowledgement';
  exception when check_violation then null;
  end;
end;
$$;

select public.kids_submit_capture_with_consent('88888888-8888-4888-8888-888888888888', true);
select public.kids_submit_capture_with_consent('88888888-8888-4888-8888-888888888888', true);
do $$
begin
  if not exists (
    select 1 from public.kids_captures where id = '88888888-8888-4888-8888-888888888888'
      and storage_consent_at is not null and storage_consent_at = submitted_at
      and storage_consent_by = '11111111-1111-4111-8111-111111111111'
      and storage_consent_version = 'kids-qa-storage-v1'
  ) then raise exception 'Missing capture acknowledgement'; end if;
end;
$$;


do $$
begin
  update storage.objects set name = name;
  if found then raise exception 'Submitted image was writable'; end if;
  begin
    insert into public.kids_tooth_history (profile_id, tooth, status, note)
      values ('77777777-7777-4777-8777-777777777777', 54, 'reviewed', 'Intento desde cuenta familiar');
    raise exception 'Family could write into the odontogram';
  exception when insufficient_privilege then null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
do $$
begin
  if exists (select from public.kids_family_profiles) or exists (select from storage.objects) then
    raise exception 'Other family could read private data';
  end if;
end;
$$;

select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', true);
do $$
begin
  if (select count(*) from storage.objects) <> 3 then raise exception 'Professional could not open shared images'; end if;
  begin
    insert into public.kids_tooth_history (profile_id, tooth, status, note)
      values ('77777777-7777-4777-8777-777777777777', 59, 'reviewed', 'FDI inválido');
    raise exception 'Invalid tooth was accepted';
  exception when check_violation then null;
  end;
end;
$$;

insert into public.kids_tooth_history (profile_id, tooth, status, note)
values ('77777777-7777-4777-8777-777777777777', 54, 'reviewed', 'Registro sintético en pieza FDI');
select public.kids_review_capture('88888888-8888-4888-8888-888888888888', 'Revisión sintética');

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
do $$
begin
  if not exists (select from public.kids_captures where review_note = 'Revisión sintética'
      and reviewed_by = '33333333-3333-4333-8333-333333333333')
    or not exists (select from public.kids_tooth_history where tooth = 54) then
    raise exception 'The family could not see the professional result';
  end if;
end;
$$;
select public.kids_set_professional_access('77777777-7777-4777-8777-777777777777', '33333333-3333-4333-8333-333333333333', false);

select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', true);
do $$
begin
  if exists (select from public.kids_family_profiles) or exists (select from storage.objects)
      or exists (select from public.kids_captures) or exists (select from public.kids_tooth_history) then
    raise exception 'Revocation did not close all reads';
  end if;
  begin
    perform public.kids_review_capture('88888888-8888-4888-8888-888888888888', 'Sin acceso');
    raise exception 'Revoked professional could review';
  exception when insufficient_privilege then null;
  end;
end;
$$;
rollback;
