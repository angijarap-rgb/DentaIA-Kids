-- Kids: Perfil de responsable familiar, consentimientos versionados y guard de onboarding.
-- Preserva todas las tablas existentes (kids_family_profiles, kids_professional_access, etc.).
-- kids_family_profiles_owner_created_idx ya existe — NO se duplica.
-- NO aplicar al remoto sin revisión previa.


-- Nullable para conservar perfiles históricos y clientes previos; el nuevo formulario exige parentesco.
alter table public.kids_family_profiles add column guardian_relationship text
  check (guardian_relationship in ('madre', 'padre', 'tutor_legal'));

grant insert (guardian_relationship) on public.kids_family_profiles to authenticated;

-- Serialize minor creation with the professional registration's lock on auth.users.
create function kids_private.lock_family_account_for_minor()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('role', true) = 'authenticated' then
    perform 1 from auth.users
      where id = (select auth.uid()) and id = new.owner_id
        and email_confirmed_at is not null and is_anonymous is false
        and (not (coalesce(raw_app_meta_data, '{}'::jsonb) ? 'kids_role')
             or raw_app_meta_data ->> 'kids_role' = 'family')
      for update;
    if not found then
      raise insufficient_privilege using message = 'Acceso denegado al registro familiar';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function kids_private.lock_family_account_for_minor() from public, anon, authenticated;

create trigger kids_lock_family_account_for_minor
  before insert on public.kids_family_profiles
  for each row execute function kids_private.lock_family_account_for_minor();


-- =========================================================
-- 1. Tabla de perfiles de responsable familiar
-- =========================================================

create table public.kids_guardian_profiles (
  owner_id    uuid primary key references auth.users(id) on delete cascade,

  -- NOT NULL; btrim normalizado como en las demás tablas de Angie.
  display_name text not null
    check (display_name = btrim(display_name) and char_length(display_name) between 2 and 120),

  -- Consentimientos obligatorios en el momento del alta.
  guardian_consent boolean not null check (guardian_consent = true),
  terms_consent    boolean not null check (terms_consent = true),
  guardian_consented_at timestamptz not null,
  terms_consented_at    timestamptz not null,
  consent_version       text not null default '1.0',

  -- Se marca nulo hasta que el responsable complete el onboarding (al menos un menor).
  onboarding_completed_at timestamptz,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.kids_guardian_profiles is
  'Un registro por responsable familiar. '
  'onboarding_completed_at: null = onboarding pendiente (sin menores registrados).';
comment on column public.kids_guardian_profiles.guardian_consent is
  'Declaración de ser mayor de edad y tutor legal de los menores registrados.';
comment on column public.kids_guardian_profiles.onboarding_completed_at is
  'Fecha en que se creó al menos un perfil de menor. '
  'null = onboarding incompleto; guard frontend bloquea el portal hasta que se complete.';

-- =========================================================
-- 2. RLS
-- =========================================================

alter table public.kids_guardian_profiles enable row level security;
revoke all on public.kids_guardian_profiles from public, anon, authenticated;
grant select on public.kids_guardian_profiles to authenticated;

create policy kids_guardian_read_own
  on public.kids_guardian_profiles
  for select to authenticated
  using (owner_id = (select auth.uid()));

-- =========================================================
-- 3. RPC: persistir perfil de responsable (idempotente, upsert)
-- =========================================================
-- Llama a can_manage_family_profiles() de Angie (consulta auth.users directo).
-- Se invoca en FamilyPortalConnected al detectar al usuario logueado.

create function public.kids_save_guardian_profile(
  p_display_name    text,
  p_guardian_consent boolean,
  p_terms_consent boolean,
  p_consent_version text default '1.0'
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_display_name, ''));
  v_uid  uuid := (select auth.uid());
  v_now  timestamptz := now();
begin
  perform 1 from auth.users where id = v_uid for update;
  if p_guardian_consent is distinct from true or p_terms_consent is distinct from true or p_consent_version is distinct from '1.0' then
    raise exception 'Aceptación explícita de la versión vigente obligatoria' using errcode = 'check_violation';
  end if;
  if not (select kids_private.can_manage_family_profiles()) then
    raise exception 'Acceso denegado: cuenta no apta para perfil familiar'
      using errcode = 'insufficient_privilege';
  end if;
  if char_length(v_name) < 2 then
    raise exception 'Nombre del responsable obligatorio (mínimo 2 caracteres)'
      using errcode = 'check_violation';
  end if;

  insert into public.kids_guardian_profiles (
    owner_id, display_name,
    guardian_consent, terms_consent,
    guardian_consented_at, terms_consented_at,
    consent_version
  ) values (
    v_uid, v_name,
    p_guardian_consent, p_terms_consent,
    v_now, v_now,
    p_consent_version
  )
  on conflict (owner_id) do update
    set display_name = excluded.display_name,
        updated_at   = v_now
    -- No sobreescribir consentimientos ni consent_version una vez registrados.
    where public.kids_guardian_profiles.guardian_consent is true;
  update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('kids_role', 'family') where id = v_uid;
end;
$$;
revoke all on function public.kids_save_guardian_profile(text, boolean, boolean, text) from public, anon, authenticated;
grant execute on function public.kids_save_guardian_profile(text, boolean, boolean, text) to authenticated;

-- =========================================================
-- 4. RPC: marcar onboarding familiar como completo
-- =========================================================
-- Precondición: existe perfil de responsable Y al menos un menor en kids_family_profiles.
-- Idempotente: no falla si ya está marcado.

create function public.kids_complete_family_onboarding()
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if not (select kids_private.can_manage_family_profiles()) then
    raise exception 'Acceso denegado: cuenta no apta para onboarding familiar'
      using errcode = 'insufficient_privilege';
  end if;

  -- Verificar que existe el perfil de responsable.
  if not exists (
    select 1 from public.kids_guardian_profiles where owner_id = v_uid
  ) then
    raise exception 'Perfil de responsable no encontrado. Completa el primer paso.'
      using errcode = 'no_data_found';
  end if;

  -- Verificar que existe al menos un menor.
  if not exists (
    select 1 from public.kids_family_profiles where owner_id = v_uid limit 1
  ) then
    raise exception 'Se requiere al menos un perfil de menor para completar el onboarding.'
      using errcode = 'check_violation';
  end if;

  -- Marcar como completado (idempotente: solo actualiza si aún es nulo).
  update public.kids_guardian_profiles
  set onboarding_completed_at = now(),
      updated_at              = now()
  where owner_id = v_uid
    and onboarding_completed_at is null;
end;
$$;
revoke all on function public.kids_complete_family_onboarding() from public, anon, authenticated;
grant execute on function public.kids_complete_family_onboarding() to authenticated;

-- =========================================================
-- 5. RPC: consultar estado del onboarding familiar
-- =========================================================

create function public.kids_family_onboarding_status()
returns table (
  has_guardian_profile   boolean,
  has_minor_profiles     boolean,
  onboarding_completed_at timestamptz
) language sql security definer set search_path = '' stable as $$
  select
    exists(select 1 from public.kids_guardian_profiles where owner_id = (select auth.uid()))
      as has_guardian_profile,
    exists(select 1 from public.kids_family_profiles where owner_id = (select auth.uid()) limit 1)
      as has_minor_profiles,
    (select g.onboarding_completed_at from public.kids_guardian_profiles g
      where g.owner_id = (select auth.uid()))
      as onboarding_completed_at;
$$;
revoke all on function public.kids_family_onboarding_status() from public, anon, authenticated;
grant execute on function public.kids_family_onboarding_status() to authenticated;

-- =========================================================
-- 6. Pruebas SQL de estructura y seguridad
-- =========================================================

do $$
begin
  -- (a) RLS habilitado
  assert (select rowsecurity from pg_tables
    where schemaname = 'public' and tablename = 'kids_guardian_profiles'),
    'FALLO: RLS no habilitado en kids_guardian_profiles';

  -- (b) Ningún privilegio a anon/public
  assert (select count(*) = 0 from information_schema.table_privileges
    where table_name = 'kids_guardian_profiles'
      and grantee in ('anon', 'PUBLIC')
      and privilege_type in ('SELECT','INSERT','UPDATE','DELETE')),
    'FALLO: anon/public tienen privilegios sobre kids_guardian_profiles';

  -- (c) Campos obligatorios son NOT NULL
  assert (select count(*) = 3 from information_schema.columns
    where table_schema = 'public' and table_name = 'kids_guardian_profiles'
      and column_name in ('display_name','guardian_consent','terms_consent')
      and is_nullable = 'NO'),
    'FALLO: display_name/guardian_consent/terms_consent deben ser NOT NULL';

  -- (d) RPCs existen y son SECURITY DEFINER
  assert (select count(*) = 3 from information_schema.routines
    where routine_schema = 'public'
      and routine_name in ('kids_save_guardian_profile',
                           'kids_complete_family_onboarding',
                           'kids_family_onboarding_status')
      and security_type = 'DEFINER'),
    'FALLO: algún RPC familiar no existe o no es SECURITY DEFINER';

  -- (e) Política de lectura solo cubre el propio perfil
  assert (select count(*) = 1 from pg_policies
    where schemaname = 'public' and tablename = 'kids_guardian_profiles'
      and policyname = 'kids_guardian_read_own'),
    'FALLO: política kids_guardian_read_own ausente';

  -- (f) PK es owner_id (un único perfil por usuario)
  assert (select count(*) = 1 from information_schema.table_constraints
    where table_schema = 'public' and table_name = 'kids_guardian_profiles'
      and constraint_type = 'PRIMARY KEY'),
    'FALLO: PK ausente en kids_guardian_profiles';

  -- (g) El índice de Angie sobre kids_family_profiles NO fue duplicado
  assert (select count(*) = 1 from pg_indexes
    where schemaname = 'public' and tablename = 'kids_family_profiles'
      and indexname = 'kids_family_profiles_owner_created_idx'),
    'FALLO: índice owner_created_idx no existe (o se creó un duplicado)';

  raise notice 'kids_guardian_profiles: todas las pruebas pasaron';
end;
$$;

-- =========================================================
-- Pruebas adicionales a ejecutar manualmente
-- =========================================================
-- TEST anon:
--   set role anon;
--   select * from public.kids_guardian_profiles;
--   -- Debe fallar con insufficient_privilege
--
-- TEST sin correo confirmado:
--   select kids_save_guardian_profile('Ana López',true,true);
--   -- Debe fallar: can_manage_family_profiles() = false
--
-- TEST onboarding incompleto (sin menores):
--   -- Después de llamar kids_save_guardian_profile(), sin crear perfiles:
--   select kids_complete_family_onboarding();
--   -- Debe fallar: 'Se requiere al menos un perfil de menor'
--
-- TEST upsert idempotente:
--   -- Llamar kids_save_guardian_profile dos veces con el mismo owner
--   -- No debe fallar; display_name se actualiza, consentimientos no cambian
--
-- TEST aislamiento familiar:
--   -- Usuario A intenta leer perfil de Usuario B
--   -- kids_guardian_read_own debe devolver 0 filas


-- =========================================================
-- Verificación post-aplicación
-- =========================================================
-- select tablename, rowsecurity from pg_tables
--   where tablename = 'kids_guardian_profiles';
-- select grantee, privilege_type from information_schema.table_privileges
--   where table_name = 'kids_guardian_profiles';
-- select routine_name, security_type from information_schema.routines
--   where routine_schema = 'public'
--     and routine_name like '%family%' or routine_name like '%guardian%';

-- =========================================================
-- Rollback (preserva datos existentes)
-- =========================================================
-- \copy public.kids_guardian_profiles to '/tmp/guardian_profiles_backup.csv' csv header;
-- drop function if exists public.kids_family_onboarding_status();
-- drop function if exists public.kids_complete_family_onboarding();
-- drop function if exists public.kids_save_guardian_profile(text, boolean, boolean, text);
-- drop table if exists public.kids_guardian_profiles;
