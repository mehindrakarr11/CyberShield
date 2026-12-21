-- =====================================================================
-- CyberShield · Migration 007 · Scam detection (history, reports, feedback)
-- Run AFTER 006_admin_analytics.sql. Adds 3 tables; nothing existing is changed.
--
-- PRIVACY BY DESIGN
--  * The text of a scanned message or link is NEVER stored. detection_history keeps only
--    the type, the score, the risk level and the list of warning-sign CODES.
--  * scam_reports holds a description the person chose to send. The website removes phone
--    numbers, e-mail addresses and long numbers before saving it.
--
-- HOW TO RUN: Supabase dashboard -> SQL Editor -> paste this file -> Run.
-- =====================================================================

-- ---------------------------------------------------------------------
-- detection_history: one row per scan the person chose to save
-- ---------------------------------------------------------------------
create table public.detection_history (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles (id) on delete cascade,
  detection_type      text not null check (detection_type in ('message', 'url')),
  risk_score          int  not null check (risk_score between 0 and 100),
  risk_level          text not null check (risk_level in ('low', 'medium', 'high')),
  detected_indicators jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(detected_indicators) = 'array'
                             and jsonb_array_length(detected_indicators) <= 30),
  created_at          timestamptz not null default now(),
  -- the level must agree with the score (same thresholds as the website: 30 and 60)
  constraint detection_level_matches_score check (
    (risk_score < 30 and risk_level = 'low')
    or (risk_score between 30 and 59 and risk_level = 'medium')
    or (risk_score >= 60 and risk_level = 'high'))
);

-- ---------------------------------------------------------------------
-- detection_feedback: "was this result right?" (one answer per person per scan)
-- ---------------------------------------------------------------------
create table public.detection_feedback (
  id           uuid primary key default gen_random_uuid(),
  detection_id uuid not null references public.detection_history (id) on delete cascade,
  user_id      uuid not null references public.profiles (id) on delete cascade,
  feedback     text not null check (feedback in ('helpful', 'too_high', 'too_low')),
  created_at   timestamptz not null default now(),
  unique (detection_id, user_id)
);

-- ---------------------------------------------------------------------
-- scam_reports: a suspected scam a learner reports for the team to review
-- ---------------------------------------------------------------------
create table public.scam_reports (
  id          uuid primary key default gen_random_uuid(),
  -- kept (set to null) if the account is deleted, because the text holds no personal data
  user_id     uuid references public.profiles (id) on delete set null,
  report_type text not null check (report_type in ('sms', 'whatsapp', 'email', 'website', 'call', 'other')),
  description text not null check (char_length(btrim(description)) between 10 and 2000),
  status      text not null default 'new' check (status in ('new', 'reviewing', 'resolved', 'dismissed')),
  reviewed_at timestamptz,
  created_at  timestamptz not null default now()
);

create index detection_history_user_idx   on public.detection_history  (user_id, created_at desc);
create index detection_feedback_detection_idx on public.detection_feedback (detection_id);
create index detection_feedback_user_idx  on public.detection_feedback (user_id);
create index scam_reports_status_idx      on public.scam_reports (status, created_at desc);
create index scam_reports_user_idx        on public.scam_reports (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- Guards that RLS alone cannot express
-- ---------------------------------------------------------------------

-- A report is evidence: after it is sent only its STATUS may change (and only by an admin,
-- see the policies below). Moving it to a reviewed state records when.
create or replace function public.protect_scam_report()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id
     or new.report_type is distinct from old.report_type
     or new.description is distinct from old.description
     or new.created_at is distinct from old.created_at then
    raise exception 'A scam report cannot be edited after it is sent.' using errcode = '42501';
  end if;
  if new.status is distinct from old.status then
    new.reviewed_at = case when new.status = 'new' then null else now() end;
  end if;
  return new;
end;
$$;
create trigger scam_reports_protect before update on public.scam_reports
  for each row execute function public.protect_scam_report();

-- A simple brake against flooding: at most 20 reports and 300 saved scans per person per day.
create or replace function public.limit_daily_inserts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  daily_limit int := case tg_table_name when 'scam_reports' then 20 else 300 end;
  used int;
begin
  if tg_table_name = 'scam_reports' then
    select count(*) into used from public.scam_reports
      where user_id = new.user_id and created_at > now() - interval '1 day';
  else
    select count(*) into used from public.detection_history
      where user_id = new.user_id and created_at > now() - interval '1 day';
  end if;
  if used >= daily_limit then
    raise exception 'Daily limit reached. Please try again tomorrow.' using errcode = '54000';
  end if;
  return new;
end;
$$;
create trigger scam_reports_daily_limit before insert on public.scam_reports
  for each row execute function public.limit_daily_inserts();
create trigger detection_history_daily_limit before insert on public.detection_history
  for each row execute function public.limit_daily_inserts();

-- ---------------------------------------------------------------------
-- Row Level Security. Visitors (anon) get nothing at all from these tables.
-- ---------------------------------------------------------------------
alter table public.detection_history  enable row level security;
alter table public.detection_feedback enable row level security;
alter table public.scam_reports       enable row level security;

revoke all on public.detection_history, public.detection_feedback, public.scam_reports from anon;
grant select, insert, delete on public.detection_history  to authenticated;
grant select, insert, update on public.detection_feedback to authenticated;
grant select, insert, update on public.scam_reports       to authenticated;

-- detection_history: own rows only (admins see counts through admin_detection_stats(), not rows)
create policy "detection_history: read own" on public.detection_history for select to authenticated
  using (user_id = (select auth.uid()));
create policy "detection_history: insert own" on public.detection_history for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "detection_history: delete own" on public.detection_history for delete to authenticated
  using (user_id = (select auth.uid()));

-- detection_feedback: only about your own scans
create policy "detection_feedback: read own" on public.detection_feedback for select to authenticated
  using (user_id = (select auth.uid()));
create policy "detection_feedback: insert own" on public.detection_feedback for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.detection_history h
                where h.id = detection_id and h.user_id = (select auth.uid())));
create policy "detection_feedback: update own" on public.detection_feedback for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.detection_history h
                where h.id = detection_id and h.user_id = (select auth.uid())));

-- scam_reports: anyone logged in may send one (as themselves, status 'new'); they read their
-- own; only admins read all and change the status.
create policy "scam_reports: read own or admin" on public.scam_reports for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
create policy "scam_reports: insert own" on public.scam_reports for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'new' and reviewed_at is null);
create policy "scam_reports: admin update" on public.scam_reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- admin_detection_stats(): counts only, for the admin overview. No text, no names.
-- ---------------------------------------------------------------------
create or replace function public.admin_detection_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'only admins can read detection statistics' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'scans_total', (select count(*) from public.detection_history),
    'scans_30_days', (select count(*) from public.detection_history
                       where created_at > now() - interval '30 days'),
    'by_type', jsonb_build_object(
      'message', (select count(*) from public.detection_history where detection_type = 'message'),
      'url',     (select count(*) from public.detection_history where detection_type = 'url')),
    'by_level', jsonb_build_object(
      'low',    (select count(*) from public.detection_history where risk_level = 'low'),
      'medium', (select count(*) from public.detection_history where risk_level = 'medium'),
      'high',   (select count(*) from public.detection_history where risk_level = 'high')),
    'reports', jsonb_build_object(
      'new',       (select count(*) from public.scam_reports where status = 'new'),
      'reviewing', (select count(*) from public.scam_reports where status = 'reviewing'),
      'resolved',  (select count(*) from public.scam_reports where status = 'resolved'),
      'dismissed', (select count(*) from public.scam_reports where status = 'dismissed')),
    'feedback', jsonb_build_object(
      'helpful',  (select count(*) from public.detection_feedback where feedback = 'helpful'),
      'too_high', (select count(*) from public.detection_feedback where feedback = 'too_high'),
      'too_low',  (select count(*) from public.detection_feedback where feedback = 'too_low'))
  );
end;
$$;
revoke all on function public.admin_detection_stats() from public;
grant execute on function public.admin_detection_stats() to authenticated;
