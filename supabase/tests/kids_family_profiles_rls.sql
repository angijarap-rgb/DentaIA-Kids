begin;

insert into auth.users (id, email_confirmed_at, is_anonymous, raw_app_meta_data) values
  ('11111111-1111-4111-8111-111111111111', now(), false, '{}'),
  ('22222222-2222-4222-8222-222222222222', now(), false, '{"kids_role":"family"}'),
  ('33333333-3333-4333-8333-333333333333', now(), false, '{"kids_role":"professional"}'),
  ('44444444-4444-4444-8444-444444444444', null, false, '{}'),
  ('55555555-5555-4555-8555-555555555555', now(), true, '{}');

set local role anon;
do $$
begin
  begin
    perform id from public.kids_family_profiles;
    raise exception 'Anon could read profiles';
  exception when insufficient_privilege then null;
  end;
end;
$$;

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
insert into public.kids_family_profiles (alias, age_group) values ('Perfil A', '6–8 años');
do $$
begin
  if (select count(*) from public.kids_family_profiles where alias = 'Perfil A' and owner_id = auth.uid()) <> 1 then
    raise exception 'Family A could not read its own profile';
  end if;
  begin
    insert into public.kids_family_profiles (owner_id, alias, age_group)
    values ('22222222-2222-4222-8222-222222222222', 'Dueño falso', '6–8 años');
    raise exception 'Family A could set an owner';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.kids_family_profiles (alias, age_group) values ('Rango inválido', 'Mayor de edad');
    raise exception 'Invalid age group accepted';
  exception when check_violation then null;
  end;
end;
$$;

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
insert into public.kids_family_profiles (alias, age_group) values ('Perfil B', '9–12 años');
do $$
begin
  if (select count(*) from public.kids_family_profiles) <> 1
    or exists (select from public.kids_family_profiles where alias = 'Perfil A') then
    raise exception 'Family B could read cross-account data or could not read its own profile';
  end if;
end;
$$;

reset role;
update auth.users
set raw_app_meta_data = '{"kids_role":"suspended"}'
where id = '11111111-1111-4111-8111-111111111111';
set local role authenticated;

do $$
declare
  denied_user uuid;
begin
  foreach denied_user in array array[
    '11111111-1111-4111-8111-111111111111'::uuid,
    '33333333-3333-4333-8333-333333333333'::uuid,
    '44444444-4444-4444-8444-444444444444'::uuid,
    '55555555-5555-4555-8555-555555555555'::uuid
  ] loop
    perform set_config('request.jwt.claim.sub', denied_user::text, true);
    if exists (select from public.kids_family_profiles) then
      raise exception 'Restricted identity could read a profile';
    end if;
    begin
      insert into public.kids_family_profiles (alias, age_group) values ('Acceso denegado', '6–8 años');
      raise exception 'Restricted identity could create a profile';
    exception when insufficient_privilege then null;
    end;
  end loop;
end;
$$;

rollback;
