-- Run together in the SQL Editor. No account or real data needed.
begin;
do $$ begin
 if has_function_privilege('anon','public.ivry_admin(text,uuid,int,text,jsonb)','execute')
 or has_table_privilege('anon','public.ivry_publications','INSERT,UPDATE,DELETE,TRUNCATE')
 or has_table_privilege('authenticated','public.ivry_publications','INSERT,UPDATE,DELETE,TRUNCATE')
 or has_schema_privilege('authenticated','app_private','usage')
 or not has_table_privilege('anon','public.ivry_publications','select') then
  raise exception 'Unexpected permissions';
 end if;
end $$;
set local role authenticated;
do $$ begin
 perform public.ivry_admin('list');
 raise exception 'Unlisted user accepted';
exception when insufficient_privilege then null;
end $$;
rollback;
