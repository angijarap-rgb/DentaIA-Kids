begin;

do $$
declare
  guardian uuid := gen_random_uuid();
  stranger uuid := gen_random_uuid();
  dentist uuid := gen_random_uuid();
  profile uuid := gen_random_uuid();
  capture uuid := gen_random_uuid();
  consent uuid;
  result_id uuid;
  response jsonb := jsonb_build_object(
    'schema_version', '1.0', 'run_id', gen_random_uuid(), 'image_id', gen_random_uuid(),
    'analysis_status', 'partial', 'professional_review_required', true,
    'model_versions', '[{"module":"dentatoothseg","enabled":true,"run_id":"training-v2","checkpoint_name":"step.pt","extra":"discard"}]'::jsonb,
    'dental_instances', '[{"instance_id":1,"fdi":"54","bbox":[1,2,3,4],"mask_thumbnail_b64":"discard"}]'::jsonb,
    'original_image', 'discard');
  observations jsonb := '[{"tooth":54,"note":"Observación sintética"}]';
begin
  insert into auth.users(id, email_confirmed_at, raw_app_meta_data) values
    (guardian, now(), '{}'), (stranger, now(), '{}'), (dentist, now(), '{"kids_role":"professional"}');
  insert into public.kids_family_profiles(id, owner_id, alias, age_group) values (profile, guardian, 'QA', '6–8 años');
  insert into public.kids_captures(id, profile_id, submitted_at) values (capture, profile, now());

  if has_function_privilege('anon','public.kids_save_ml_result(uuid,jsonb)','execute')
     or has_function_privilege('authenticated','public.kids_save_ml_result(uuid,jsonb)','execute')
     or not has_function_privilege('service_role','public.kids_save_ml_result(uuid,jsonb)','execute')
  then raise exception 'Invalid persistence grants'; end if;

  set local role authenticated;
  perform set_config('request.jwt.claim.sub', stranger::text, true);
  begin
    perform public.kids_set_ml_consent(capture, true, '1.0');
    raise exception 'Cross-account consent accepted';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', guardian::text, true);
  consent := public.kids_set_ml_consent(capture, true, '1.0');
  response := response || jsonb_build_object('_authorized_consent_id', consent);
  begin
    perform public.kids_save_ml_result(capture, response);
    raise exception 'Authenticated persistence accepted';
  exception when insufficient_privilege then null;
  end;
  perform public.kids_set_ml_consent(capture, false, '1.0');

  set local role service_role;
  begin
    perform public.kids_save_ml_result(capture, response || jsonb_build_object('_authorized_consent_id', gen_random_uuid()));
    raise exception 'Persistence without applicable consent accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.kids_save_ml_result(capture, response);
    raise exception 'Revoked consent accepted';
  exception when insufficient_privilege then null;
  end;

  set local role authenticated;
  consent := public.kids_set_ml_consent(capture, true, '1.0');
  perform public.kids_set_professional_access(profile, dentist, true);
  set local role service_role;
  begin
    perform public.kids_save_ml_result(capture, response);
    raise exception 'Stale dispatch accepted after regrant';
  exception when insufficient_privilege then null;
  end;
  response := response || jsonb_build_object('_authorized_consent_id', consent);
  result_id := public.kids_save_ml_result(capture, response);
  if result_id is distinct from public.kids_save_ml_result(capture, response) then
    raise exception 'Persistence is not idempotent';
  end if;

  set local role authenticated;
  if exists(select 1 from public.kids_ml_results where id=result_id) then
    raise exception 'Unreviewed result visible to family';
  end if;
  perform set_config('request.jwt.claim.sub', stranger::text, true);
  if exists(select 1 from public.kids_ml_results where id=result_id)
    or exists(select 1 from public.kids_ml_consents where id=consent) then
    raise exception 'Cross-account result or consent visible';
  end if;
  perform set_config('request.jwt.claim.sub', dentist::text, true);
  if not exists(select 1 from public.kids_ml_results where id=result_id
      and model_versions->0->>'run_id' = 'training-v2'
      and technical_summary#>>'{teeth,0,fdi}' = '54'
      and not (to_jsonb(kids_ml_results)::text like '%discard%')) then
    raise exception 'Result unavailable or unexpected data persisted';
  end if;
  perform public.kids_review_ml_result(result_id, 'confirmed', observations);
  perform public.kids_review_ml_result(result_id, 'confirmed', observations);
  if (select count(*) from public.kids_tooth_history where ml_result_id=result_id and tooth=54) <> 1 then
    raise exception 'Duplicate or missing tooth history';
  end if;

  perform set_config('request.jwt.claim.sub', guardian::text, true);
  if not exists(select 1 from public.kids_ml_results where id=result_id and review_status='confirmed')
    or not exists(select 1 from public.kids_tooth_history where ml_result_id=result_id and tooth=54) then
    raise exception 'Confirmed result or tooth history unavailable to guardian';
  end if;
  perform public.kids_set_professional_access(profile, dentist, false);
  perform set_config('request.jwt.claim.sub', dentist::text, true);
  if exists(select 1 from public.kids_ml_results where id=result_id) then raise exception 'Revoked access still reads ML result'; end if;
  begin
    perform public.kids_review_ml_result(result_id, 'confirmed', observations);
    raise exception 'Revoked access still reviews ML result';
  exception when insufficient_privilege then null;
  end;
  reset role;
end;
$$;

rollback;
