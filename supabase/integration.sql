-- Local isolated test database only (mock auth.users).
begin;
insert into auth.users values ('12345678-0000-0000-0000-000000000001');
insert into app_private.admins select id from auth.users;
set local role authenticated;
set local request.jwt.claim.sub='12345678-0000-0000-0000-000000000001';
do $$
declare
 sample jsonb:='{"format":"ivry-design","version":1,"materials":{},"textures":{"wall":"data:image/webp;base64,AAAA"},"ceilings":{},"furniture":[{"id":"test","purchase":{"owned":true,"cents":123}}]}';
 a uuid;
 b uuid;
begin
 a:=(public.ivry_admin('create',title=>'A',design=>sample)->>'id')::uuid;
 b:=(public.ivry_admin('create',title=>'B',design=>sample)->>'id')::uuid;
 if public.ivry_admin('read',a)<>sample then raise exception 'Read mismatch';end if;
 perform public.ivry_admin('publish',a,1);
 perform public.ivry_admin('default',a,1);
 perform public.ivry_admin('rename',a,1,'Renamed');
 if exists(select from public.ivry_publications where name<>'A' or payload::text like '%purchase%' or not is_default) then raise exception 'Private leak';end if;
 begin
  perform public.ivry_admin('save',a,1,design=>sample);
  raise exception 'Stale write accepted';
 exception when sqlstate '40001' then null;
 end;
 for i in 2..33 loop perform public.ivry_admin('save',a,i,design=>sample);end loop;
 if jsonb_array_length(public.ivry_admin('history',a))<>30 then raise exception 'History length';end if;
 perform public.ivry_admin('publish',b,1);
 perform public.ivry_admin('default',b,1);
 perform public.ivry_admin('hide',a,34);
 perform public.ivry_admin('delete',a,34);
 if jsonb_array_length(public.ivry_admin('list'))<>1 then raise exception 'Delete failed';end if;
end $$;
reset role;
do $$ begin if (select count(*) from app_private.assets)<>1 then raise exception 'Dedup failed';end if;end $$;
set local role anon;
do $$ begin if (select count(*) from public.ivry_publications where name='B' and is_default)<>1 then raise exception 'Public read failed';end if;end $$;
rollback;
