-- =====================================================================
-- CyberShield · Migration 001 · Tables and constraints
-- Design reference: DATABASE_DESIGN.md
--
-- HOW TO RUN: open the Supabase dashboard → SQL Editor → paste this file → Run.
-- Run the migrations in number order: 001, 002, 003, 004. Never edit a file
-- that has already been run on a shared project; add a new numbered file instead.
-- =====================================================================

-- Small helper used in CHECK rules: a translatable value must be a JSON object
-- that contains a non-empty English ("en") text, e.g. {"en": "Hello", "kn": "..."}.
create or replace function public.has_english(j jsonb)
returns boolean
language sql
immutable
as $$
  select jsonb_typeof(j) = 'object' and coalesce(length(btrim(j ->> 'en')), 0) > 0
$$;

-- ---------------------------------------------------------------------
-- profiles: one row per registered user (email/password live in auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id                 uuid primary key references auth.users (id) on delete cascade,
  full_name          text not null check (char_length(btrim(full_name)) between 1 and 100),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'kn', 'hi')),
  age_group          text check (age_group in ('student', 'adult', 'senior')),
  role               text not null default 'learner' check (role in ('learner', 'admin')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        jsonb not null check (public.has_english(name)),
  description jsonb not null check (public.has_english(description)),
  icon        text,
  sort_order  int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- lessons
-- ---------------------------------------------------------------------
create table public.lessons (
  id                uuid primary key default gen_random_uuid(),
  category_id       uuid not null references public.categories (id) on delete restrict,
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             jsonb not null check (public.has_english(title)),
  summary           jsonb not null check (public.has_english(summary)),
  body              jsonb not null check (public.has_english(body)),   -- Markdown
  key_takeaways     jsonb,                                              -- Markdown list
  difficulty        text not null default 'beginner' check (difficulty in ('beginner', 'intermediate')),
  estimated_minutes int not null default 5 check (estimated_minutes between 1 and 120),
  audience          text[] not null default '{general}'
                    check (cardinality(audience) > 0 and audience <@ array['student', 'senior', 'general']),
  sort_order        int not null default 0,
  status            text not null default 'draft'
                    check (status in ('draft', 'pending_review', 'published', 'archived')),
  reviewed_by       text,
  reviewed_on       date,
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  -- Faculty-approval rule: nothing can be published without a reviewer name and date.
  constraint lessons_published_requires_review
    check (status <> 'published' or (reviewed_by is not null and reviewed_on is not null))
);

-- ---------------------------------------------------------------------
-- scenarios, steps and choices
-- ---------------------------------------------------------------------
create table public.scenarios (
  id                uuid primary key default gen_random_uuid(),
  category_id       uuid not null references public.categories (id) on delete restrict,
  lesson_id         uuid references public.lessons (id) on delete set null,
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             jsonb not null check (public.has_english(title)),
  intro             jsonb not null check (public.has_english(intro)),
  difficulty        text not null default 'beginner' check (difficulty in ('beginner', 'intermediate')),
  estimated_minutes int not null default 3 check (estimated_minutes between 1 and 60),
  status            text not null default 'draft'
                    check (status in ('draft', 'pending_review', 'published', 'archived')),
  reviewed_by       text,
  reviewed_on       date,
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint scenarios_published_requires_review
    check (status <> 'published' or (reviewed_by is not null and reviewed_on is not null))
);

create table public.scenario_steps (
  id           uuid primary key default gen_random_uuid(),
  scenario_id  uuid not null references public.scenarios (id) on delete cascade,
  step_number  int not null check (step_number >= 1),
  channel      text not null default 'other'
               check (channel in ('sms', 'whatsapp', 'email', 'call', 'website', 'social', 'other')),
  sender_label jsonb check (sender_label is null or public.has_english(sender_label)),
  situation    jsonb not null check (public.has_english(situation)),
  unique (scenario_id, step_number)
);

create table public.scenario_choices (
  id          uuid primary key default gen_random_uuid(),
  step_id     uuid not null references public.scenario_steps (id) on delete cascade,
  choice_text jsonb not null check (public.has_english(choice_text)),
  feedback    jsonb not null check (public.has_english(feedback)),
  is_safe     boolean not null default false,
  sort_order  int not null default 0
);

-- ---------------------------------------------------------------------
-- quizzes, questions and options
-- ---------------------------------------------------------------------
create table public.quizzes (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid not null references public.categories (id) on delete restrict,
  lesson_id       uuid references public.lessons (id) on delete set null,
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           jsonb not null check (public.has_english(title)),
  description     jsonb check (description is null or public.has_english(description)),
  pass_percentage int not null default 60 check (pass_percentage between 1 and 100),
  status          text not null default 'draft'
                  check (status in ('draft', 'pending_review', 'published', 'archived')),
  reviewed_by     text,
  reviewed_on     date,
  created_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint quizzes_published_requires_review
    check (status <> 'published' or (reviewed_by is not null and reviewed_on is not null))
);

create table public.quiz_questions (
  id            uuid primary key default gen_random_uuid(),
  quiz_id       uuid not null references public.quizzes (id) on delete cascade,
  question_text jsonb not null check (public.has_english(question_text)),
  explanation   jsonb not null check (public.has_english(explanation)),
  sort_order    int not null default 0
);

create table public.quiz_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions (id) on delete cascade,
  option_text jsonb not null check (public.has_english(option_text)),
  is_correct  boolean not null default false,
  sort_order  int not null default 0
);

-- At most ONE correct option per question (the admin form checks "at least one").
create unique index quiz_options_one_correct_per_question
  on public.quiz_options (question_id) where is_correct;

-- ---------------------------------------------------------------------
-- learner activity
-- ---------------------------------------------------------------------
create table public.lesson_progress (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  lesson_id      uuid not null references public.lessons (id) on delete restrict,
  last_viewed_at timestamptz not null default now(),
  completed_at   timestamptz,
  unique (user_id, lesson_id)
);

create table public.scenario_attempts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  scenario_id  uuid not null references public.scenarios (id) on delete restrict,
  safe_choices int not null check (safe_choices >= 0),
  total_steps  int not null check (total_steps >= 1),
  completed_at timestamptz not null default now(),
  check (safe_choices <= total_steps)
);

create table public.quiz_attempts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  quiz_id         uuid not null references public.quizzes (id) on delete restrict,
  score           int not null check (score >= 0),
  total_questions int not null check (total_questions >= 1),
  percentage      int not null check (percentage between 0 and 100),
  passed          boolean not null,
  submitted_at    timestamptz not null default now(),
  check (score <= total_questions)
);

create table public.quiz_attempt_answers (
  id                 uuid primary key default gen_random_uuid(),
  attempt_id         uuid not null references public.quiz_attempts (id) on delete cascade,
  question_id        uuid not null references public.quiz_questions (id) on delete restrict,
  selected_option_id uuid not null references public.quiz_options (id) on delete restrict,
  is_correct         boolean not null,
  unique (attempt_id, question_id)
);

-- ---------------------------------------------------------------------
-- achievements
-- ---------------------------------------------------------------------
create table public.badges (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  name        jsonb not null check (public.has_english(name)),
  description jsonb not null check (public.has_english(description)),
  icon        text,
  rule_type   text not null
              check (rule_type in ('lessons_completed', 'scenarios_completed', 'quizzes_passed',
                                   'category_completed', 'perfect_quiz')),
  rule_value  int not null default 1 check (rule_value >= 1),
  category_id uuid references public.categories (id) on delete cascade,
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table public.user_badges (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  badge_id   uuid not null references public.badges (id) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique (user_id, badge_id)
);

-- ---------------------------------------------------------------------
-- resource directory
-- ---------------------------------------------------------------------
create table public.resources (
  id               uuid primary key default gen_random_uuid(),
  type             text not null check (type in ('helpline', 'official_portal', 'guide', 'organisation')),
  name             jsonb not null check (public.has_english(name)),
  description      jsonb not null check (public.has_english(description)),
  phone            text,
  website_url      text check (website_url is null or website_url ~* '^https://'),
  is_featured      boolean not null default false,
  last_verified_on date not null default current_date,
  sort_order       int not null default 0,
  status           text not null default 'draft'
                   check (status in ('draft', 'pending_review', 'published', 'archived')),
  reviewed_by      text,
  reviewed_on      date,
  created_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (phone is not null or website_url is not null),
  constraint resources_published_requires_review
    check (status <> 'published' or (reviewed_by is not null and reviewed_on is not null))
);
