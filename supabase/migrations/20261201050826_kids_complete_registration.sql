-- Kids: Registro profesional con tabla SQL, verificación COP manual y procedimiento admin.
-- Preserva todas las tablas, funciones y políticas previas de Angie.
-- NO aplicar al remoto sin revisión previa.


-- =========================================================
-- 0. Helpers privados (patrón de Angie: consultan auth.users directo)
-- =========================================================

-- Detecta si el caller puede registrarse como profesional.
-- Usa auth.users directamente, igual que can_manage_family_profiles().
create or replace function kids_private.can_register_professional()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users
    where id                   = (select auth.uid())
      and email_confirmed_at   is not null
      and is_anonymous         is false
      -- No aprobado ya como profesional ni como admin
      and coalesce(raw_app_meta_data ->> 'kids_role', '')
          in ('', 'professional_pending', 'professional_rejected')
      and not exists (select 1 from public.kids_family_profiles where owner_id = auth.users.id)
  );
$$;
revoke all on function kids_private.can_register_professional() from public, anon, authenticated;
grant execute on function kids_private.can_register_professional() to authenticated;

-- Detecta si el caller es administrador Kids: service_role o kids_admin en app_metadata.
create or replace function kids_private.is_kids_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select current_setting('role', true) = 'service_role'
      or exists (
        select 1 from auth.users
        where id                 = (select auth.uid())
          and email_confirmed_at is not null
          and is_anonymous       is false
          and raw_app_meta_data ->> 'kids_role' = 'kids_admin'
      );
$$;
revoke all on function kids_private.is_kids_admin() from public, anon, authenticated;

-- =========================================================
-- 1. Tabla de solicitudes de registro profesional
-- =========================================================

create table public.kids_professional_registrations (
  user_id    uuid primary key references auth.users(id) on delete cascade,

  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),

  -- NOT NULL; los valores son normalizados (trim) por la función de inserción.
  display_name text not null
    check (display_name = btrim(display_name) and char_length(display_name) between 2 and 120),
  specialty    text not null
    check (specialty = btrim(specialty) and char_length(specialty) between 2 and 80),
  cop_number   text not null
    check (cop_number = btrim(cop_number) and cop_number ~ '^\d{4,6}$'),
  institution  text
    check (institution is null
           or (institution = btrim(institution) and char_length(institution) between 2 and 120)),

  -- Consentimiento registrado en el momento del envío
  cop_accuracy_consent      boolean not null check (cop_accuracy_consent = true),
  cop_accuracy_consented_at timestamptz not null,
  consent_version           text not null default '1.0',

  submitted_at    timestamptz not null default now(),
  reviewed_at     timestamptz,
  reviewed_by     uuid references auth.users(id) on delete set null,
  rejection_reason text
    check (rejection_reason is null or char_length(btrim(rejection_reason)) between 1 and 500),
  created_at      timestamptz not null default now(),

  -- Coherencia: revisión requiere reviewed_at
  constraint kids_prof_reg_reviewed_check check (
    (reviewed_at is null and reviewed_by is null and rejection_reason is null)
    or (reviewed_at is not null)
  )
);

comment on table public.kids_professional_registrations is
  'Solicitudes de acceso profesional Kids — verificación COP manual requerida; sin validación externa.';
comment on column public.kids_professional_registrations.status is
  'pending: pendiente de revisión | approved: COP verificado (admin) | rejected: no aprobado. '
  'El estado lo gestiona únicamente kids_admin_review_professional().';
comment on column public.kids_professional_registrations.cop_number is
  'Número COP declarado (4-6 dígitos). Validación manual; sin consulta a registro externo.';

-- Solo un COP aprobado por número (un profesional activo por COP).
create unique index kids_prof_reg_approved_cop_unique
  on public.kids_professional_registrations (cop_number)
  where status = 'approved';

-- Búsqueda de pendientes para revisión admin.
create index kids_prof_reg_pending_idx
  on public.kids_professional_registrations (submitted_at)
  where status = 'pending';

-- =========================================================
-- 2. RLS
-- =========================================================

alter table public.kids_professional_registrations enable row level security;
revoke all on public.kids_professional_registrations from public, anon, authenticated;
grant select on public.kids_professional_registrations to authenticated;

create policy kids_prof_reg_read_own
  on public.kids_professional_registrations
  for select to authenticated
  using (user_id = (select auth.uid()));

-- =========================================================
-- 3. RPC: registrar solicitud profesional (idempotente)
-- =========================================================

create function public.kids_register_professional(
  p_display_name text,
  p_specialty    text,
  p_cop_number   text,
  p_cop_accuracy_consent boolean,
  p_institution  text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_display_name, ''));
  v_spec text := btrim(coalesce(p_specialty, ''));
  v_cop  text := btrim(coalesce(p_cop_number, ''));
  v_inst text := nullif(btrim(coalesce(p_institution, '')), '');
  v_uid  uuid := (select auth.uid());
begin
  perform 1 from auth.users where id = v_uid for update;
  if p_cop_accuracy_consent is distinct from true then
    raise exception 'Consentimiento COP obligatorio' using errcode = 'check_violation';
  end if;
  if not (select kids_private.can_register_professional()) then
    raise exception 'Acceso denegado: cuenta no apta para registro profesional'
      using errcode = 'insufficient_privilege';
  end if;
  if char_length(v_name) < 2 then
    raise exception 'Nombre completo obligatorio (mínimo 2 caracteres)'
      using errcode = 'check_violation';
  end if;
  if char_length(v_spec) < 2 then
    raise exception 'Especialidad obligatoria (mínimo 2 caracteres)'
      using errcode = 'check_violation';
  end if;
  if v_cop !~ '^\d{4,6}$' then
    raise exception 'Número COP inválido: 4-6 dígitos requeridos'
      using errcode = 'check_violation';
  end if;

  insert into public.kids_professional_registrations (
    user_id, display_name, specialty, cop_number, institution,
    cop_accuracy_consent, cop_accuracy_consented_at, consent_version
  ) values (
    v_uid, v_name, v_spec, v_cop, v_inst,
    p_cop_accuracy_consent, now(), '1.0'
  )
  on conflict (user_id) do update
    set display_name             = excluded.display_name,
        specialty                = excluded.specialty,
        cop_number               = excluded.cop_number,
        institution              = excluded.institution,
        cop_accuracy_consented_at = excluded.cop_accuracy_consented_at,
        submitted_at             = now(),
        -- Re-apertura para solicitudes rechazadas
        status           = 'pending',
        reviewed_at      = null,
        reviewed_by      = null,
        rejection_reason = null
    where public.kids_professional_registrations.status in ('pending', 'rejected');

  -- Marcar la cuenta como profesional pendiente; nunca conceder acceso clínico aquí.
  -- Sesiones activas siguen con JWT anterior; el nuevo estado se refleja en el próximo login.
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('kids_role', 'professional_pending')
  where id = v_uid;
end;
$$;
revoke all on function public.kids_register_professional(text, text, text, boolean, text)
  from public, anon, authenticated;
grant execute on function public.kids_register_professional(text, text, text, boolean, text)
  to authenticated;

-- =========================================================
-- 4. RPC: revisión administrativa (aprobación / rechazo)
-- =========================================================
-- Solo service_role o usuario con kids_admin en app_metadata puede llamarla.
-- Actualiza la tabla Y raw_app_meta_data para coherencia.
-- Las sesiones activas mantienen su JWT hasta que el usuario vuelva a autenticarse.

create function public.kids_admin_review_professional(
  p_user_id          uuid,
  p_approve          boolean,
  p_rejection_reason text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_new_role text;
  v_updated  int;
begin
  if not (select kids_private.is_kids_admin()) then
    raise exception 'Acceso denegado: se requiere rol kids_admin'
      using errcode = 'insufficient_privilege';
  end if;
  if p_approve is null then
    raise exception 'Decisión obligatoria' using errcode = 'check_violation';
  end if;
  perform 1 from auth.users where id = p_user_id and email_confirmed_at is not null and is_anonymous is false and raw_app_meta_data ->> 'kids_role' = 'professional_pending' for update;
  if not found then raise exception 'Cuenta no apta para revisión' using errcode = 'insufficient_privilege'; end if;
  if p_approve and p_rejection_reason is not null then
    raise exception 'No se puede incluir motivo de rechazo en una aprobación'
      using errcode = 'check_violation';
  end if;
  if not p_approve and btrim(coalesce(p_rejection_reason, '')) = '' then
    raise exception 'El motivo de rechazo es obligatorio'
      using errcode = 'check_violation';
  end if;

  v_new_role := case when p_approve then 'professional' else 'professional_rejected' end;

  update public.kids_professional_registrations
  set status           = case when p_approve then 'approved' else 'rejected' end,
      reviewed_at      = now(),
      reviewed_by      = (select auth.uid()),
      rejection_reason = case when not p_approve then btrim(p_rejection_reason) else null end
  where user_id = p_user_id
    and status   = 'pending';
  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    raise exception 'No se encontró solicitud pendiente para el usuario indicado'
      using errcode = 'no_data_found';
  end if;

  -- Coherencia: actualizar app_metadata para que auth.getUser() refleje el nuevo estado.
  -- Nota: las sesiones activas conservan su JWT anterior hasta la siguiente autenticación.
  update auth.users
  set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
    || jsonb_build_object('kids_role', v_new_role)
  where id = p_user_id;

  if not found then
    raise exception 'Usuario no encontrado en auth.users'
      using errcode = 'no_data_found';
  end if;
end;
$$;
revoke all on function public.kids_admin_review_professional(uuid, boolean, text)
  from public, anon, authenticated;
-- Accesible por service_role y por autenticados con kids_admin (controlado internamente).
grant execute on function public.kids_admin_review_professional(uuid, boolean, text)
  to authenticated, service_role;

-- =========================================================
-- 5. RPC: consultar estado de la propia solicitud (desde DB, no de user_metadata)
-- =========================================================

create function public.kids_professional_registration_status()
returns table (status text, rejection_reason text, submitted_at timestamptz)
language sql security definer set search_path = '' stable as $$
  select r.status, r.rejection_reason, r.submitted_at
  from public.kids_professional_registrations r
  where r.user_id = (select auth.uid());
$$;
revoke all on function public.kids_professional_registration_status()
  from public, anon, authenticated;
grant execute on function public.kids_professional_registration_status()
  to authenticated;

-- =========================================================
-- 6. Pruebas SQL de estructura y seguridad
-- =========================================================

do $$
begin
  -- (a) RLS habilitado
  assert (select rowsecurity from pg_tables
    where schemaname = 'public' and tablename = 'kids_professional_registrations'),
    'FALLO: RLS no habilitado en kids_professional_registrations';

  -- (b) Ningún privilegio a anon/public
  assert (select count(*) = 0 from information_schema.table_privileges
    where table_name = 'kids_professional_registrations'
      and grantee in ('anon', 'PUBLIC')
      and privilege_type in ('SELECT','INSERT','UPDATE','DELETE')),
    'FALLO: anon/public tienen privilegios sobre kids_professional_registrations';

  -- (c) Campos requeridos son NOT NULL
  assert (select count(*) = 3 from information_schema.columns
    where table_schema = 'public' and table_name = 'kids_professional_registrations'
      and column_name in ('display_name','specialty','cop_number')
      and is_nullable = 'NO'),
    'FALLO: display_name/specialty/cop_number deben ser NOT NULL';

  -- (d) Consentimiento es NOT NULL
  assert (select count(*) = 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'kids_professional_registrations'
      and column_name = 'cop_accuracy_consent' and is_nullable = 'NO'),
    'FALLO: cop_accuracy_consent debe ser NOT NULL';

  -- (e) Funciones RPCs existen y son SECURITY DEFINER
  assert (select count(*) = 3 from information_schema.routines
    where routine_schema = 'public'
      and routine_name in ('kids_register_professional',
                           'kids_admin_review_professional',
                           'kids_professional_registration_status')
      and security_type = 'DEFINER'),
    'FALLO: algún RPC profesional no existe o no es SECURITY DEFINER';

  -- (f) Helpers privados existen
  assert (select count(*) = 2 from information_schema.routines
    where routine_schema = 'kids_private'
      and routine_name in ('can_register_professional','is_kids_admin')),
    'FALLO: helpers privados can_register_professional / is_kids_admin ausentes';

  -- (g) Índice de COP único para aprobados
  assert (select count(*) = 1 from pg_indexes
    where schemaname = 'public' and tablename = 'kids_professional_registrations'
      and indexname = 'kids_prof_reg_approved_cop_unique'),
    'FALLO: índice kids_prof_reg_approved_cop_unique ausente';

  -- (h) La política de lectura cubre solo el propio registro
  assert (select count(*) = 1 from pg_policies
    where schemaname = 'public' and tablename = 'kids_professional_registrations'
      and policyname = 'kids_prof_reg_read_own'),
    'FALLO: política kids_prof_reg_read_own ausente';

  raise notice 'kids_professional_registrations: todas las pruebas pasaron';
end;
$$;

-- =========================================================
-- Pruebas adicionales de seguridad a ejecutar manualmente
-- (requieren PostgREST o test suite con usuarios reales)
-- =========================================================
-- TEST anon:
--   set role anon;
--   select * from public.kids_professional_registrations;
--   -- Debe fallar con insufficient_privilege
--
-- TEST sin correo confirmado:
--   set role authenticated;
--   set local request.jwt.claims to '{"sub":"...","email_confirmed_at":null}';
--   select kids_register_professional('X','Y','1234',true);
--   -- Debe fallar: can_register_professional() = false
--
-- TEST acceso cruzado:
--   -- Usuario A intenta leer registro de Usuario B
--   -- La política kids_prof_reg_read_own debe devolver 0 filas
--
-- TEST escalamiento: usuario sin kids_admin intenta aprobar
--   select kids_admin_review_professional('<uuid>', true);
--   -- Debe fallar: insufficient_privilege
--
-- TEST COP duplicado aprobado:
--   -- Intentar aprobar dos usuarios con el mismo COP
--   -- El segundo debe fallar por kids_prof_reg_approved_cop_unique


-- =========================================================
-- Verificación post-aplicación
-- =========================================================
-- select tablename, rowsecurity from pg_tables
--   where tablename = 'kids_professional_registrations';
-- select grantee, privilege_type from information_schema.table_privileges
--   where table_name = 'kids_professional_registrations';
-- select routine_name, security_type from information_schema.routines
--   where routine_schema in ('public','kids_private')
--     and routine_name like '%professional%';

-- =========================================================
-- Rollback (preserva datos existentes antes de hacer DROP)
-- =========================================================
-- \copy public.kids_professional_registrations to '/tmp/prof_reg_backup.csv' csv header;
-- drop function if exists public.kids_admin_review_professional(uuid, boolean, text);
-- drop function if exists public.kids_professional_registration_status();
-- drop function if exists public.kids_register_professional(text, text, text, boolean, text);
-- drop function if exists kids_private.is_kids_admin();
-- drop function if exists kids_private.can_register_professional();
-- drop table if exists public.kids_professional_registrations;
