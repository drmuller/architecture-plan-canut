-- Disposable PostgreSQL instance only. Stand in for Supabase Auth.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$
 select current_setting('request.jwt.claim.sub',true)::uuid
$$;
