begin;

do $$
declare
  guardian uuid := gen_random_uuid();
  applicant uuid := gen_random_uuid();
  admin uuid := gen_random_uuid();
  unconfirmed uuid := gen_random_uuid();
  original_consent timestamptz;
begin
  insert into auth.users (id, email, email_confirmed_at, raw_app_meta_data)
  values (guardian, guardian::text || '@example.invalid', now(), '{}'),
         (applicant, applicant::text || '@example.invalid', now(), '{}'),
         (admin, admin::text || '@example.invalid', now(), '{"kids_role":"kids_admin"}'),
         (unconfirmed, unconfirmed::text || '@example.invalid', null, '{}');

  set local role authenticated;
  perform set_config('request.jwt.claim.sub', unconfirmed::text, true);
  begin
    perform public.kids_save_guardian_profile('Responsable QA', true, true);
    raise exception 'Unconfirmed account created a guardian profile';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.kids_register_professional('Profesional QA', 'Odontología', '123456', true);
    raise exception 'Unconfirmed account registered as professional';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', guardian::text, true);
  begin
    perform public.kids_save_guardian_profile('Responsable QA', true, false);
    raise exception 'Guardian profile accepted missing consent';
  exception when check_violation then null;
  end;
  perform public.kids_save_guardian_profile('Responsable QA', true, true);
  select guardian_consented_at into strict original_consent from public.kids_guardian_profiles where owner_id = guardian;
  begin
    perform public.kids_complete_family_onboarding();
    raise exception 'Onboarding completed without a minor';
  exception when check_violation then null;
  end;
  insert into public.kids_family_profiles (alias, age_group, guardian_relationship)
    values ('Menor QA', '6–8 años', 'tutor_legal');
  perform public.kids_complete_family_onboarding();
  perform public.kids_save_guardian_profile('Responsable QA editado', true, true);
  if not exists (select 1 from public.kids_family_onboarding_status()
      where has_guardian_profile and has_minor_profiles and onboarding_completed_at is not null)
    or not exists (select 1 from public.kids_guardian_profiles where owner_id = guardian
      and display_name = 'Responsable QA editado' and guardian_consented_at = original_consent)
  then raise exception 'Family onboarding or consent preservation failed'; end if;

  perform set_config('request.jwt.claim.sub', applicant::text, true);
  begin
    perform public.kids_register_professional('Profesional QA', 'Odontología', '123456', false);
    raise exception 'Registration accepted missing COP consent';
  exception when check_violation then null;
  end;
  perform public.kids_register_professional('Profesional QA', 'Odontología', '123456', true);
  if not exists (select 1 from public.kids_professional_registration_status() where status = 'pending')
    or exists (select 1 from public.kids_guardian_profiles where owner_id = guardian)
  then raise exception 'Pending status or guardian isolation failed'; end if;
  begin
    perform public.kids_admin_review_professional(applicant, true);
    raise exception 'Professional approved their own registration';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.kids_family_profiles (alias, age_group) values ('Menor QA', '6–8 años');
    raise exception 'Pending professional created a minor profile';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub', admin::text, true);
  perform public.kids_admin_review_professional(applicant, false, 'Verificación QA');
  perform set_config('request.jwt.claim.sub', applicant::text, true);
  if not exists (select 1 from public.kids_professional_registration_status()
      where status = 'rejected' and rejection_reason = 'Verificación QA')
  then raise exception 'Professional rejection was not recorded'; end if;
  perform public.kids_register_professional('Profesional QA', 'Odontología', '123456', true);
  perform set_config('request.jwt.claim.sub', admin::text, true);
  perform public.kids_admin_review_professional(applicant, true);
  perform set_config('request.jwt.claim.sub', applicant::text, true);
  if not exists (select 1 from public.kids_professional_registration_status() where status = 'approved')
  then raise exception 'Professional approval or authorization failed'; end if;

  perform set_config('request.jwt.claim.sub', guardian::text, true);
  if exists (select 1 from public.kids_professional_registrations where user_id = applicant)
  then raise exception 'Professional registration leaked across accounts'; end if;
  reset role;
  if not exists (select 1 from auth.users where id = applicant and raw_app_meta_data ->> 'kids_role' = 'professional')
  then raise exception 'Approval did not update Auth app metadata'; end if;
end;
$$;

rollback;
