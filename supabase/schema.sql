-- Run as the project owner in Supabase SQL Editor. Re-runnable.
begin;
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;
-- Retain the old data for migration, close both legacy access paths.
drop function if exists public.ivry_save_design(integer,jsonb);
do $$ begin
 if to_regclass('public.ivry_design') is not null then
  revoke all on public.ivry_design from public,anon,authenticated;
  drop policy if exists "Anyone can view the shared apartment" on public.ivry_design;
 end if;
end $$;

create table if not exists app_private.admins(
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists app_private.designs(
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(btrim(name)) between 1 and 60),
 revision int not null default 0,
 updated_at timestamptz not null default now()
);
create table if not exists app_private.versions(
 id uuid references app_private.designs on delete cascade,
 revision int not null,
 saved_at timestamptz not null default now(),
 payload jsonb not null,
 primary key(id,revision)
);
create table if not exists app_private.assets(
 hash text primary key, data text not null
);
create table if not exists public.ivry_publications(
 id uuid primary key references app_private.designs on delete cascade,
 name text not null, revision int not null, payload jsonb not null,
 is_default boolean not null default false,
 published_at timestamptz not null default now()
);
create unique index if not exists ivry_one_default on public.ivry_publications(is_default) where is_default;
alter table app_private.admins enable row level security;
alter table app_private.designs enable row level security;
alter table app_private.versions enable row level security;
alter table app_private.assets enable row level security;
alter table public.ivry_publications enable row level security;
revoke all on all tables in schema app_private from public,anon,authenticated;
revoke all on public.ivry_publications from public,anon,authenticated;
grant select on public.ivry_publications to anon,authenticated;
drop policy if exists ivry_read on public.ivry_publications;
create policy ivry_read on public.ivry_publications for select to anon,authenticated using(true);

create or replace function public.ivry_admin(op text, target uuid default null,
 expected int default null, title text default null, design jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 d app_private.designs;
 doc jsonb;
 tex record;
 digest text;
 chosen int;
begin
 if not exists(select 1 from app_private.admins where user_id=auth.uid()) then
  raise insufficient_privilege using message='Admin requis';
 end if;
 if op='list' then
  return coalesce((select jsonb_agg(to_jsonb(s) || jsonb_build_object('published',p.revision,'is_default',p.is_default)
    order by s.updated_at desc) from app_private.designs s left join public.ivry_publications p using(id)),'[]');
 end if;
 if op='legacy' then
  if to_regclass('public.ivry_design') is null then return null; end if;
  select payload into doc from public.ivry_design where id='ivry';
  return doc;
 end if;
 if op='history' then
  return coalesce((select jsonb_agg(jsonb_build_object('revision',revision,'saved_at',saved_at) order by revision desc)
    from app_private.versions where id=target),'[]');
 end if;
 if op='create' then
  insert into app_private.designs(name) values(btrim(title)) returning * into d;
  target:=d.id;
 else
  select * into strict d from app_private.designs where id=target for update;
  if op<>'read' and expected is distinct from d.revision then
   raise sqlstate '40001' using message='Version modifiée sur un autre appareil. Rechargez la disposition.';
  end if;
 end if;
 if op in ('read','publish','rename') then
  chosen:=case when op='read' then coalesce(expected,d.revision) else d.revision end;
  select payload into strict doc from app_private.versions where id=target and revision=chosen;
  if op='rename' then design:=doc;
  else
   for tex in select * from jsonb_each_text(doc->'textures') loop
    if left(tex.value,1)='#' then
     select data into strict digest from app_private.assets where hash=substr(tex.value,2);
     doc:=jsonb_set(doc,array['textures',tex.key],to_jsonb(digest));
    end if;
   end loop;
   if op='read' then return doc; end if;
   -- Only the validated visual fields belong in a public snapshot.
   doc:=jsonb_build_object('format','ivry-design','version',1,'units','metres',
    'materials',doc->'materials','textures',doc->'textures','ceilings',doc->'ceilings',
    'furniture',(select jsonb_agg(item-'purchase' order by n)
      from jsonb_array_elements(doc->'furniture') with ordinality as a(item,n)));
   for tex in select * from jsonb_each((select payload from app_private.versions where id=target and revision=chosen))
     where key in ('pax','furnitureColours','figure','diningTable') loop
    doc:=jsonb_set(doc,array[tex.key],tex.value);
   end loop;
   insert into public.ivry_publications(id,name,revision,payload) values(target,d.name,d.revision,doc)
    on conflict(id) do update set name=excluded.name,revision=excluded.revision,payload=excluded.payload,published_at=now();
   return to_jsonb(d);
  end if;
 end if;
 if op in ('save','create','rename') then
  if design->>'format' is distinct from 'ivry-design' or design->'version' is distinct from '1'::jsonb
    or jsonb_typeof(design->'furniture') is distinct from 'array'
    or jsonb_typeof(design->'textures') is distinct from 'object'
    or jsonb_typeof(design->'materials') is distinct from 'object'
    or jsonb_typeof(design->'ceilings') is distinct from 'object'
    or octet_length(design::text)>8388608 then raise exception 'Projet invalide'; end if;
  if op<>'rename' then
   for tex in select * from jsonb_each_text(design->'textures') loop
    if left(tex.value,1)='@' then continue; end if;
    if tex.value is null or tex.value !~ '^data:image/(webp|png|jpeg);base64,' then raise exception 'Texture invalide'; end if;
    digest:=encode(sha256(convert_to(tex.value,'UTF8')),'hex');
    insert into app_private.assets values(digest,tex.value) on conflict do nothing;
    design:=jsonb_set(design,array['textures',tex.key],to_jsonb('#'||digest));
   end loop;
  end if;
  update app_private.designs set revision=revision+1,updated_at=now(),
    name=case when op='rename' then btrim(title) else name end where id=target returning * into d;
  insert into app_private.versions(id,revision,payload) values(target,d.revision,design);
  delete from app_private.versions where id=target and revision<=d.revision-30;
 elsif op='default' then
  update public.ivry_publications set is_default=false where is_default;
  update public.ivry_publications set is_default=true where id=target;
  if not found then raise exception 'Publiez cette disposition avant de la définir par défaut.'; end if;
 elsif op in ('hide','delete') then
  if exists(select from public.ivry_publications where id=target and is_default for update) then
   raise exception 'Choisissez une autre disposition par défaut avant cette opération.';
  end if;
  delete from public.ivry_publications where id=target;
  if op='delete' then delete from app_private.designs where id=target; end if;
 else raise exception 'Commande inconnue';
 end if;
 return to_jsonb(d);
end $$;
revoke all on function public.ivry_admin(text,uuid,int,text,jsonb) from public,anon,authenticated;
grant execute on function public.ivry_admin(text,uuid,int,text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
