-- Run as a single script in the SQL Editor after schema.sql.
-- Exercise the browser role and roll back both the design and history.
begin;
set local role anon;
do $$
declare
  previous integer;
  saved integer;
  sample jsonb := '{"format":"ivry-design","version":1}';
begin
  if has_table_privilege(current_user,'public.ivry_design','INSERT,UPDATE,DELETE,TRUNCATE')
     or has_schema_privilege(current_user,'app_private','USAGE') then
    raise exception 'Unexpected direct write or history privileges';
  end if;
  select revision into strict previous from public.ivry_design where id='ivry';
  select revision into strict saved from public.ivry_save_design(previous,sample);
  if saved <> previous+1 then raise exception 'Invalid revision'; end if;
  begin
    perform public.ivry_save_design(previous,sample);
    raise exception 'Stale save accepted';
  exception when sqlstate '40001' then null;
  end;
end $$;
rollback;
