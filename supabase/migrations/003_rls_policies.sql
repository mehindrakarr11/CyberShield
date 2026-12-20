-- =====================================================================
-- CyberShield · Migration 003 · Row Level Security (RLS)
-- Run AFTER 002_functions_triggers.sql. See DATABASE_DESIGN.md §7.
--
-- RLS = rules inside the database that decide, row by row, who may read or
-- change data. A table with RLS switched on and NO policy allows nothing.
--   anon          = visitor who is not logged in
--   authenticated = any logged-in user (learner or admin)
-- =====================================================================

-- Privileges (RLS then narrows these down to the allowed rows)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.lessons, public.resources, public.badges to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Tables that can be added later keep the same safe default: no access until a policy exists.

-- Switch RLS on for EVERY table (requirement NFR-SEC-01)
alter table public.profiles             enable row level security;
alter table public.categories           enable row level security;
alter table public.lessons              enable row level security;
alter table public.scenarios            enable row level security;
alter table public.scenario_steps       enable row level security;
alter table public.scenario_choices     enable row level security;
alter table public.quizzes              enable row level security;
alter table public.quiz_questions       enable row level security;
alter table public.quiz_options         enable row level security;
alter table public.lesson_progress      enable row level security;
alter table public.scenario_attempts    enable row level security;
alter table public.quiz_attempts        enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.badges               enable row level security;
alter table public.user_badges          enable row level security;
alter table public.resources            enable row level security;

-- ---------------------------------------------------------------------
-- profiles: own row (or admin). Role changes are guarded by a trigger.
-- No INSERT policy: rows are created by the sign-up trigger only.
-- ---------------------------------------------------------------------
create policy "profiles: read own or admin"   on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());
create policy "profiles: update own or admin" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- ---------------------------------------------------------------------
-- Public content: visitors read published items; admins can do everything
-- ---------------------------------------------------------------------
create policy "categories: public read active" on public.categories for select to anon, authenticated
  using (is_active);
create policy "categories: admin all" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "lessons: public read published" on public.lessons for select to anon, authenticated
  using (status = 'published');
create policy "lessons: admin all" on public.lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "resources: public read published" on public.resources for select to anon, authenticated
  using (status = 'published');
create policy "resources: admin all" on public.resources for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "badges: public read active" on public.badges for select to anon, authenticated
  using (is_active);
create policy "badges: admin all" on public.badges for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Scenarios and quizzes: logged-in users read published items.
-- Child rows are readable only when their parent is published.
-- ---------------------------------------------------------------------
create policy "scenarios: read published" on public.scenarios for select to authenticated
  using (status = 'published');
create policy "scenarios: admin all" on public.scenarios for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "scenario_steps: read if parent published" on public.scenario_steps for select to authenticated
  using (exists (select 1 from public.scenarios s where s.id = scenario_id and s.status = 'published'));
create policy "scenario_steps: admin all" on public.scenario_steps for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "scenario_choices: read if parent published" on public.scenario_choices for select to authenticated
  using (exists (
    select 1 from public.scenario_steps st
    join public.scenarios s on s.id = st.scenario_id
    where st.id = step_id and s.status = 'published'));
create policy "scenario_choices: admin all" on public.scenario_choices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "quizzes: read published" on public.quizzes for select to authenticated
  using (status = 'published');
create policy "quizzes: admin all" on public.quizzes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "quiz_questions: read if parent published" on public.quiz_questions for select to authenticated
  using (exists (select 1 from public.quizzes q where q.id = quiz_id and q.status = 'published'));
create policy "quiz_questions: admin all" on public.quiz_questions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- NOTE: quiz_options includes is_correct. Our pages never SELECT that column before
-- submission (see PROJECT_PLAN.md §10, limitation 10).
create policy "quiz_options: read if parent published" on public.quiz_options for select to authenticated
  using (exists (
    select 1 from public.quiz_questions qq
    join public.quizzes q on q.id = qq.quiz_id
    where qq.id = question_id and q.status = 'published'));
create policy "quiz_options: admin all" on public.quiz_options for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- Learner activity: every learner sees and writes ONLY their own rows.
-- Admins may read everything (for analytics).
-- ---------------------------------------------------------------------
create policy "lesson_progress: read own or admin" on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "lesson_progress: insert own" on public.lesson_progress for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "lesson_progress: update own" on public.lesson_progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "scenario_attempts: read own or admin" on public.scenario_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "scenario_attempts: insert own" on public.scenario_attempts for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "quiz_attempts: read own or admin" on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "quiz_attempts: insert own" on public.quiz_attempts for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "quiz_attempt_answers: read own or admin" on public.quiz_attempt_answers for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));
create policy "quiz_attempt_answers: insert own" on public.quiz_attempt_answers for insert to authenticated
  with check (exists (
    select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));

create policy "user_badges: read own or admin" on public.user_badges for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "user_badges: insert own" on public.user_badges for insert to authenticated
  with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Self-check: this query must return ZERO rows (every table has RLS on).
-- ---------------------------------------------------------------------
--   select tablename from pg_tables
--   where schemaname = 'public' and not rowsecurity;
