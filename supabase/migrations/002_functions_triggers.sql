-- =====================================================================
-- CyberShield · Migration 002 · Helper functions and triggers
-- Run AFTER 001_tables.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- is_admin(): true when the logged-in user has role = 'admin'.
-- SECURITY DEFINER lets it read `profiles` without being blocked by RLS
-- (otherwise the profiles policy that calls it would loop on itself).
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  )
$$;

-- ---------------------------------------------------------------------
-- updated_at: keep the column current on every update
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at   before update on public.profiles   for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories for each row execute function public.set_updated_at();
create trigger lessons_set_updated_at    before update on public.lessons    for each row execute function public.set_updated_at();
create trigger scenarios_set_updated_at  before update on public.scenarios  for each row execute function public.set_updated_at();
create trigger quizzes_set_updated_at    before update on public.quizzes    for each row execute function public.set_updated_at();
create trigger resources_set_updated_at  before update on public.resources  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Create a profile automatically when someone registers.
-- The role is ALWAYS 'learner' here, whatever the sign-up form sends.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  lang text := meta ->> 'preferred_language';
  age  text := meta ->> 'age_group';
  name text := left(btrim(coalesce(meta ->> 'full_name', '')), 100);
begin
  insert into public.profiles (id, full_name, preferred_language, age_group, role)
  values (
    new.id,
    case when name = '' then 'Learner' else name end,
    case when lang in ('en', 'kn', 'hi') then lang else 'en' end,
    case when age in ('student', 'adult', 'senior') then age else null end,
    'learner'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Role lock: only an admin may change profiles.role.
-- When auth.uid() is null the change comes from the SQL Editor / dashboard
-- (the team), which is how the FIRST admin is created.
-- ---------------------------------------------------------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Only an administrator can change a user role.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();
