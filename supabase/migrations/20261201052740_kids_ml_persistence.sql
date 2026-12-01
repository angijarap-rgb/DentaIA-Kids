create table public.kids_ml_consents (
  id uuid primary key default gen_random_uuid(),
  capture_id uuid not null references public.kids_captures(id) on delete cascade,
  granted_by uuid references auth.users(id) on delete set null,
  consent_version text not null,
  granted_at timestamptz not null default clock_timestamp(),
  revoked_at timestamptz,
  unique (id, capture_id)
);

create unique index kids_ml_consents_active on public.kids_ml_consents (capture_id)
  where revoked_at is null;

create table public.kids_ml_results (
  id uuid primary key default gen_random_uuid(),
  capture_id uuid not null references public.kids_captures(id) on delete cascade,
  consent_id uuid not null,
  run_id uuid not null unique,
  image_id uuid not null,
  schema_version text not null,
  analysis_status text not null check (analysis_status in ('complete', 'partial', 'quality_rejected', 'error')),
  model_versions jsonb not null,
  quality_status text,
  technical_summary jsonb not null,
  processing_time_ms numeric,
  review_status text not null default 'pending' check (review_status in ('pending', 'confirmed', 'rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  foreign key (consent_id, capture_id) references public.kids_ml_consents(id, capture_id) on delete cascade
);
create index kids_ml_results_capture on public.kids_ml_results(capture_id, created_at desc);

alter table public.kids_tooth_history
  add column ml_result_id uuid references public.kids_ml_results(id) on delete set null;
create unique index kids_tooth_history_ml_result_tooth on public.kids_tooth_history(ml_result_id, tooth)
  where ml_result_id is not null;

alter table public.kids_ml_consents enable row level security;
alter table public.kids_ml_results enable row level security;
revoke all on public.kids_ml_consents, public.kids_ml_results from public, anon, authenticated, service_role;
grant select on public.kids_ml_consents, public.kids_ml_results to authenticated;

create policy kids_ml_consent_read_owner on public.kids_ml_consents for select to authenticated
  using (exists (select 1 from public.kids_captures c
    where c.id = capture_id and kids_private.owns_profile(c.profile_id)));

create policy kids_ml_result_read on public.kids_ml_results for select to authenticated
  using (exists (select 1 from public.kids_captures c where c.id = capture_id and
    ((review_status = 'confirmed' and kids_private.owns_profile(c.profile_id))
     or kids_private.can_review_profile(c.profile_id))));

create function public.kids_set_ml_consent(p_capture_id uuid, p_granted boolean, p_consent_version text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_profile uuid;
  v_consent uuid;
  v_version text;
begin
  if p_granted is null or p_consent_version is null
     or p_consent_version !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$' then
    raise check_violation using message = 'Invalid ML consent';
  end if;
  select profile_id into v_profile from public.kids_captures
    where id = p_capture_id and submitted_at is not null for update;
  if not found or not kids_private.owns_profile(v_profile) then
    raise insufficient_privilege using message = 'Capture access denied';
  end if;

  select id, consent_version into v_consent, v_version from public.kids_ml_consents
    where capture_id = p_capture_id and revoked_at is null;
  if not p_granted then
    update public.kids_ml_consents set revoked_at = clock_timestamp() where id = v_consent;
    return v_consent;
  end if;
  if v_consent is not null and v_version = p_consent_version then return v_consent; end if;

  update public.kids_ml_consents set revoked_at = clock_timestamp() where id = v_consent;
  insert into public.kids_ml_consents(capture_id, granted_by, consent_version)
    values (p_capture_id, auth.uid(), p_consent_version) returning id into v_consent;
  return v_consent;
end;
$$;

create function public.kids_save_ml_result(p_capture_id uuid, p_raw_response jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_consent uuid;
  v_run uuid;
  v_image uuid;
  v_id uuid;
  v_models jsonb;
  v_quality text;
  v_summary jsonb;
  v_time numeric;
begin
  if jsonb_typeof(p_raw_response) is distinct from 'object'
     or octet_length(p_raw_response::text) > 1000000
     or p_raw_response->>'schema_version' is distinct from '1.0'
     or p_raw_response->'professional_review_required' is distinct from 'true'::jsonb
     or coalesce(p_raw_response->>'analysis_status', '') not in ('complete', 'partial', 'quality_rejected', 'error')
     or jsonb_typeof(p_raw_response->'model_versions') is distinct from 'array'
  then raise check_violation using message = 'Invalid ML response'; end if;

  -- The server binds this object to the authenticated owner's consent check before dispatch.
  v_run := (p_raw_response->>'run_id')::uuid;
  v_image := (p_raw_response->>'image_id')::uuid;
  v_consent := (p_raw_response->>'_authorized_consent_id')::uuid;
  if v_run is null or v_image is null or v_consent is null
     or jsonb_array_length(p_raw_response->'model_versions') > 32 then
    raise check_violation using message = 'Invalid ML response identifiers';
  end if;

  perform 1 from public.kids_captures where id = p_capture_id and submitted_at is not null for update;
  if not found or not exists (select 1 from public.kids_ml_consents
      where id = v_consent and capture_id = p_capture_id and revoked_at is null)
    then raise insufficient_privilege using message = 'ML consent unavailable'; end if;

  if exists (select 1 from jsonb_array_elements(p_raw_response->'model_versions') model
      where jsonb_typeof(model) is distinct from 'object'
        or coalesce(model->>'module', '') !~ '^[A-Za-z0-9_-]{1,64}$'
        or jsonb_typeof(model->'enabled') is distinct from 'boolean'
        or coalesce(model->>'run_id', '') !~ '^[A-Za-z0-9._-]{0,128}$'
        or coalesce(model->>'sha256_prefix', '') !~ '^[a-fA-F0-9]{0,64}$'
        or coalesce(model->>'checkpoint_name', '') !~ '^[A-Za-z0-9._-]{0,128}$')
  then raise check_violation using message = 'Invalid model metadata'; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'module', model->>'module', 'enabled', model->'enabled', 'run_id', model->>'run_id',
    'sha256_prefix', model->>'sha256_prefix', 'checkpoint_name', model->>'checkpoint_name'
  ) order by ord), '[]'::jsonb) into v_models
  from jsonb_array_elements(p_raw_response->'model_versions') with ordinality as models(model, ord);
  v_quality := p_raw_response#>>'{quality,quality_status}';
  if v_quality is not null and v_quality !~ '^[A-Za-z0-9_-]{1,32}$' then
    raise check_violation using message = 'Invalid quality status';
  end if;
  if jsonb_typeof(p_raw_response->'processing_time_ms') = 'number' then
    v_time := (p_raw_response->>'processing_time_ms')::numeric;
    if v_time < 0 or v_time > 86400000 then raise check_violation using message = 'Invalid processing time'; end if;
  end if;

  -- Persist typed technical fields only. Free text, source images and masks are discarded.
  v_summary := jsonb_build_object(
    'quality_score', jsonb_path_query_first(p_raw_response, '$.quality.acceptance_probability ? (@.type() == "number")'),
    'teeth', (select coalesce(jsonb_agg(jsonb_build_object(
      'instance_id', jsonb_path_query_first(item, '$.instance_id ? (@.type() == "number")'),
      'bbox', jsonb_path_query_array(item, '$.bbox[*] ? (@.type() == "number")'),
      'fdi', case when item->>'fdi' ~ '^[1-8][1-8]$' then item->>'fdi' end
    )), '[]'::jsonb) from jsonb_path_query(p_raw_response, '$.dental_instances[*] ? (@.type() == "object")') item),
    'detections', (select coalesce(jsonb_agg(jsonb_build_object(
      'instance_id', jsonb_path_query_first(item, '$.instance_id ? (@.type() == "number")'),
      'class_id', jsonb_path_query_first(item, '$.class_id ? (@.type() == "number")'),
      'bbox', jsonb_path_query_array(item, '$.bbox[*] ? (@.type() == "number")'),
      'score', jsonb_path_query_first(item, '$.score ? (@.type() == "number")')
    )), '[]'::jsonb) from jsonb_path_query(p_raw_response, '$.detections[*] ? (@.type() == "object")') item)
  );
  if octet_length(v_summary::text) > 200000 then
    raise check_violation using message = 'Technical summary exceeds storage limit';
  end if;

  insert into public.kids_ml_results(capture_id, consent_id, run_id, image_id, schema_version,
    analysis_status, model_versions, quality_status, processing_time_ms, technical_summary)
  values (p_capture_id, v_consent, v_run, v_image, '1.0', p_raw_response->>'analysis_status',
    v_models, v_quality, v_time, v_summary)
  on conflict (run_id) do nothing returning id into v_id;

  if v_id is null then
    select id into v_id from public.kids_ml_results where run_id = v_run and capture_id = p_capture_id
      and consent_id = v_consent and image_id = v_image
      and analysis_status = p_raw_response->>'analysis_status' and model_versions = v_models
      and quality_status is not distinct from v_quality and processing_time_ms is not distinct from v_time
      and technical_summary = v_summary;
    if not found then raise check_violation using message = 'Conflicting run identifier'; end if;
  end if;
  return v_id;
end;
$$;

create function public.kids_review_ml_result(p_result_id uuid, p_decision text, p_observations jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_result public.kids_ml_results%rowtype;
  v_profile uuid;
  v_user uuid := auth.uid();
begin
  if p_decision is null or p_decision not in ('confirmed', 'rejected')
     or jsonb_typeof(p_observations) is distinct from 'array' then
    raise check_violation using message = 'Invalid review';
  end if;
  if jsonb_array_length(p_observations) > 52 or octet_length(p_observations::text) > 40000
     or (p_decision = 'rejected' and p_observations <> '[]'::jsonb) then
    raise check_violation using message = 'Invalid observations';
  end if;

  select c.profile_id into v_profile from public.kids_ml_results r
    join public.kids_captures c on c.id = r.capture_id where r.id = p_result_id;
  if not found then raise insufficient_privilege using message = 'Review access denied'; end if;

  -- This lock serializes a review with deletion of the professional's access grant.
  perform 1 from public.kids_professional_access
    where profile_id = v_profile and professional_id = v_user for key share;
  if not found or not kids_private.can_review_profile(v_profile) then
    raise insufficient_privilege using message = 'Review access denied';
  end if;
  select * into strict v_result from public.kids_ml_results where id = p_result_id for update;
  if v_result.review_status <> 'pending' then
    if v_result.review_status = p_decision and v_result.reviewed_by = v_user
       and (select coalesce(jsonb_agg(jsonb_build_object('tooth', t.tooth, 'note', t.note) order by t.tooth), '[]'::jsonb)
            from public.kids_tooth_history t where t.ml_result_id = p_result_id)
         = (select coalesce(jsonb_agg(o.value order by o.value->'tooth'), '[]'::jsonb)
            from jsonb_array_elements(p_observations) o)
    then return; end if;
    raise check_violation using message = 'Review already finalized';
  end if;

  if p_decision = 'confirmed' and v_result.analysis_status not in ('complete', 'partial') then
    raise check_violation using message = 'Analysis cannot be confirmed';
  end if;
  if exists (select 1 from jsonb_array_elements(p_observations) o
      where jsonb_typeof(o) is distinct from 'object'
        or jsonb_typeof(o->'tooth') is distinct from 'number'
        or coalesce(o->>'tooth', '') !~ '^[1-8][1-8]$'
        or jsonb_typeof(o->'note') is distinct from 'string'
        or (o - 'tooth' - 'note') <> '{}'::jsonb
        or char_length(o->>'note') not between 1 and 500
        or btrim(o->>'note') <> o->>'note')
  then raise check_violation using message = 'Invalid observation format'; end if;
  insert into public.kids_tooth_history(profile_id, professional_id, tooth, status, note, ml_result_id)
    select v_profile, v_user, (o->>'tooth')::smallint, 'reviewed', o->>'note', p_result_id
      from jsonb_array_elements(p_observations) o;

  update public.kids_ml_results set review_status = p_decision, reviewed_at = clock_timestamp(), reviewed_by = v_user
    where id = p_result_id;
end;
$$;

revoke all on function public.kids_set_ml_consent(uuid, boolean, text) from public, anon, authenticated, service_role;
revoke all on function public.kids_save_ml_result(uuid, jsonb) from public, anon, authenticated, service_role;
revoke all on function public.kids_review_ml_result(uuid, text, jsonb) from public, anon, authenticated, service_role;
grant execute on function public.kids_set_ml_consent(uuid, boolean, text) to authenticated;
grant execute on function public.kids_save_ml_result(uuid, jsonb) to service_role;
grant execute on function public.kids_review_ml_result(uuid, text, jsonb) to authenticated;
