-- Assertions shared by CI and a read-only review of the Kids schema.
do $$
declare
  table_name text;
  relation regclass;
  routine_name text;
  routine regprocedure;
begin
  foreach table_name in array array[
    'kids_family_profiles', 'kids_professional_access', 'kids_captures', 'kids_tooth_history'
  ]
  loop
    relation := to_regclass('public.' || table_name);
    if relation is null or not exists (
      select from pg_class where oid = relation and relrowsecurity
    ) then
      raise exception 'Kids table % is missing or has RLS disabled', table_name;
    end if;

    if has_any_column_privilege('anon', relation, 'SELECT,INSERT,UPDATE,REFERENCES')
      or has_table_privilege('anon', relation, 'DELETE,TRUNCATE,TRIGGER') then
      raise exception 'Anonymous access must remain disabled for %', table_name;
    end if;

    if not has_table_privilege('authenticated', relation, 'SELECT')
      or has_any_column_privilege('authenticated', relation, 'UPDATE')
      or has_table_privilege('authenticated', relation, 'DELETE,TRUNCATE') then
      raise exception 'Unexpected direct authenticated privileges for %', table_name;
    end if;
  end loop;

  if has_column_privilege('authenticated', 'public.kids_family_profiles', 'owner_id', 'INSERT')
    or has_any_column_privilege('authenticated', 'public.kids_professional_access', 'INSERT')
    or has_column_privilege('authenticated', 'public.kids_captures', 'submitted_at', 'INSERT')
    or has_column_privilege('authenticated', 'public.kids_captures', 'reviewed_by', 'INSERT')
    or has_column_privilege('authenticated', 'public.kids_tooth_history', 'professional_id', 'INSERT')
    or not has_column_privilege('authenticated', 'public.kids_family_profiles', 'alias', 'INSERT') then
    raise exception 'Kids ownership, state or sharing grants diverged from the permission model';
  end if;

  foreach routine_name in array array[
    'public.kids_set_professional_access(uuid,uuid,boolean)',
    'public.kids_submit_capture(uuid)',
    'public.kids_review_capture(uuid,text)'
  ]
  loop
    routine := to_regprocedure(routine_name);
    if routine is null or has_function_privilege('anon', routine, 'EXECUTE')
      or not has_function_privilege('authenticated', routine, 'EXECUTE') then
      raise exception 'Unexpected execute privileges for %', routine_name;
    end if;
  end loop;

  if has_schema_privilege('anon', 'kids_private', 'USAGE')
    or has_function_privilege('authenticated', 'kids_private.is_professional(uuid)', 'EXECUTE') then
    raise exception 'Internal Kids role checks are exposed';
  end if;

  if not exists (
    select from storage.buckets
    where id = 'kids-qa-captures'
      and public is false
      and file_size_limit = 8388608
      and allowed_mime_types @> array['image/jpeg','image/png','image/webp']
      and cardinality(allowed_mime_types) = 3
  ) or not exists (
    select from pg_class where oid = 'storage.objects'::regclass and relrowsecurity
  ) then
    raise exception 'The Kids bucket must be private with the expected upload constraints and Storage RLS';
  end if;
end;
$$;
