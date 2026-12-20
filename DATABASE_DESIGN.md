# CyberShield — Database Design

| | |
|---|---|
| **Document** | Proposed database tables, relationships, security rules |
| **Database** | PostgreSQL on Supabase |
| **Version** | 1.0 — Phase 1 draft, for review (design only; no SQL has been run) |
| **Date** | 2026-12-19 |
| **Related** | [REQUIREMENTS.md](REQUIREMENTS.md) · [PROJECT_PLAN.md](PROJECT_PLAN.md) |

---

## 1. Design Goals

| Goal | How the design achieves it |
|---|---|
| **Small and understandable** | 16 tables of our own (plus Supabase's built-in `auth.users`) |
| **Three languages from day one** | Translatable text columns store all languages in one JSONB value |
| **Faculty-approved content only** | A status column plus a database rule: *published ⇒ reviewer name and date present* |
| **Learner history is never lost** | Content with attempts attached is archived, not deleted |
| **Security in the database** | Row Level Security (RLS) on every table |
| **Minimal personal data** | Only name, language, age group and role in `profiles`; email stays inside Supabase Auth |

---

## 2. Conventions

| Convention | Rule |
|---|---|
| Table and column names | `snake_case`, tables plural (`lessons`) |
| Primary key | `id uuid` with default `gen_random_uuid()` (except `profiles.id`, which equals the Supabase Auth user id) |
| Timestamps | `created_at`, `updated_at` as `timestamptz`, default `now()`; `updated_at` maintained by a trigger |
| URL names | `slug text` unique, lowercase with hyphens (`fake-collect-request`) |
| **(T)** translatable text | Column type `jsonb`, shape `{"en": "...", "kn": "...", "hi": "..."}`. The key `en` is **required** (a CHECK rule: `col ? 'en'`). `kn` and `hi` may be missing; the app falls back to English. |
| Status values | `draft`, `pending_review`, `published`, `archived` (stored as `text` with a CHECK rule — simpler than a custom enum type when the list may change) |
| Order | `sort_order int` controls display order |
| Deletion | Child rows `ON DELETE CASCADE` where they have no meaning alone (e.g. options of a question). Rows referenced by learner history use `ON DELETE RESTRICT`. |

### 2.1 Example of a translatable value

```json
{
  "en": "Never share your OTP",
  "kn": "ನಿಮ್ಮ OTP ಅನ್ನು ಯಾರಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ",
  "hi": "अपना OTP किसी को न बताएं"
}
```

*(Sample text only; real translations need human review.)*

### 2.2 "Reviewed content" columns (shared by lessons, scenarios, quizzes, resources)

| Column | Type | Purpose |
|---|---|---|
| `status` | text, default `'draft'` | Workflow state |
| `reviewed_by` | text, nullable | Name of the faculty reviewer (plain text — faculty don't need accounts) |
| `reviewed_on` | date, nullable | Date of approval |
| `created_by` | uuid → `profiles.id` | Admin who created it |

**Rule (CHECK constraint):** `status <> 'published' OR (reviewed_by IS NOT NULL AND reviewed_on IS NOT NULL)`

---

## 3. Entity-Relationship Diagram

```mermaid
erDiagram
    PROFILES ||--o{ LESSON_PROGRESS : "records"
    PROFILES ||--o{ SCENARIO_ATTEMPTS : "makes"
    PROFILES ||--o{ QUIZ_ATTEMPTS : "makes"
    PROFILES ||--o{ USER_BADGES : "earns"

    CATEGORIES ||--o{ LESSONS : "contains"
    CATEGORIES ||--o{ SCENARIOS : "groups"
    CATEGORIES ||--o{ QUIZZES : "groups"
    CATEGORIES |o--o{ BADGES : "category badge"

    LESSONS |o--o{ SCENARIOS : "related to"
    LESSONS |o--o{ QUIZZES : "related to"
    LESSONS ||--o{ LESSON_PROGRESS : "completed in"

    SCENARIOS ||--o{ SCENARIO_STEPS : "has"
    SCENARIO_STEPS ||--o{ SCENARIO_CHOICES : "offers"
    SCENARIOS ||--o{ SCENARIO_ATTEMPTS : "attempted in"

    QUIZZES ||--o{ QUIZ_QUESTIONS : "has"
    QUIZ_QUESTIONS ||--o{ QUIZ_OPTIONS : "offers"
    QUIZZES ||--o{ QUIZ_ATTEMPTS : "attempted in"
    QUIZ_ATTEMPTS ||--o{ QUIZ_ATTEMPT_ANSWERS : "contains"
    QUIZ_QUESTIONS ||--o{ QUIZ_ATTEMPT_ANSWERS : "answered in"
    QUIZ_OPTIONS ||--o{ QUIZ_ATTEMPT_ANSWERS : "selected as"

    BADGES ||--o{ USER_BADGES : "awarded as"
    RESOURCES {
        uuid id
    }
```

`profiles.id` is also a foreign key to Supabase's `auth.users(id)` (not drawn). `resources` stands alone: it is a directory with no relationships.

**Tables at a glance**

| Group | Tables |
|---|---|
| Users | `profiles` |
| Learning content | `categories`, `lessons` |
| Scenarios | `scenarios`, `scenario_steps`, `scenario_choices` |
| Quizzes | `quizzes`, `quiz_questions`, `quiz_options` |
| Learner activity | `lesson_progress`, `scenario_attempts`, `quiz_attempts`, `quiz_attempt_answers` |
| Achievements | `badges`, `user_badges` |
| Directory | `resources` |

---

## 4. Table Definitions

`PK` primary key · `FK` foreign key · `UQ` unique · `(T)` translatable JSONB · `NN` not null

### 4.1 `profiles`

One row per registered user, created automatically by a trigger when someone signs up. The email and password live in Supabase's own `auth.users` table.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | **PK, FK → `auth.users(id)`**, `ON DELETE CASCADE` |
| `full_name` | text NN | Max about 100 characters |
| `preferred_language` | text NN | CHECK in (`en`, `kn`, `hi`), default `en` |
| `age_group` | text | CHECK in (`student`, `adult`, `senior`), nullable |
| `role` | text NN | CHECK in (`learner`, `admin`), default `learner` |
| `created_at`, `updated_at` | timestamptz | |

*Design notes:* We do **not** copy the email here, so admin screens cannot leak it. A rule prevents anyone but an admin (or the team via the SQL editor) from changing `role`.

### 4.2 `categories`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `slug` | text NN | UQ |
| `name` | jsonb NN | (T) |
| `description` | jsonb NN | (T) |
| `icon` | text | Name of a Lucide icon, e.g. `smartphone` |
| `sort_order` | int NN | default 0 |
| `is_active` | boolean NN | default true — hides a category without deleting it |
| `created_at`, `updated_at` | timestamptz | |

### 4.3 `lessons`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `category_id` | uuid NN | FK → `categories(id)` `ON DELETE RESTRICT` |
| `slug` | text NN | UQ |
| `title` | jsonb NN | (T) |
| `summary` | jsonb NN | (T) one or two sentences for lists |
| `body` | jsonb NN | (T) **Markdown**: what it is, how it works, warning signs, what to do, where to report |
| `key_takeaways` | jsonb | (T) Markdown bullet list |
| `difficulty` | text NN | CHECK in (`beginner`, `intermediate`), default `beginner` |
| `estimated_minutes` | int NN | default 5 |
| `audience` | text[] NN | Subset of `student`, `senior`, `general`; default `{general}` — used for filtering |
| `sort_order` | int NN | Order within category |
| `status`, `reviewed_by`, `reviewed_on`, `created_by` | — | See §2.2 |
| `created_at`, `updated_at` | timestamptz | |

### 4.4 `scenarios`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `category_id` | uuid NN | FK → `categories(id)` |
| `lesson_id` | uuid | FK → `lessons(id)`, nullable — the lesson to recommend after the scenario |
| `slug` | text NN | UQ |
| `title` | jsonb NN | (T) |
| `intro` | jsonb NN | (T) short background shown before step 1 |
| `difficulty` | text NN | as in lessons |
| `estimated_minutes` | int NN | default 3 |
| `status`, `reviewed_by`, `reviewed_on`, `created_by` | — | See §2.2 |
| `created_at`, `updated_at` | timestamptz | |

### 4.5 `scenario_steps`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `scenario_id` | uuid NN | FK → `scenarios(id)` `ON DELETE CASCADE` |
| `step_number` | int NN | UQ together with `scenario_id` |
| `channel` | text NN | CHECK in (`sms`, `whatsapp`, `email`, `call`, `website`, `social`, `other`) — decides which mock-up the player draws |
| `sender_label` | jsonb | (T) e.g. "Unknown number", fictional only |
| `situation` | jsonb NN | (T) the message or event shown to the learner |

### 4.6 `scenario_choices`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `step_id` | uuid NN | FK → `scenario_steps(id)` `ON DELETE CASCADE` |
| `choice_text` | jsonb NN | (T) |
| `feedback` | jsonb NN | (T) why this is safe or unsafe |
| `is_safe` | boolean NN | Admin form requires at least one safe choice per step |
| `sort_order` | int NN | |

### 4.7 `quizzes`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `category_id` | uuid NN | FK → `categories(id)` |
| `lesson_id` | uuid | FK → `lessons(id)`, nullable (null = category-level quiz) |
| `slug` | text NN | UQ |
| `title` | jsonb NN | (T) |
| `description` | jsonb | (T) |
| `pass_percentage` | int NN | CHECK between 1 and 100, default 60 |
| `status`, `reviewed_by`, `reviewed_on`, `created_by` | — | See §2.2 |
| `created_at`, `updated_at` | timestamptz | |

### 4.8 `quiz_questions`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `quiz_id` | uuid NN | FK → `quizzes(id)` `ON DELETE CASCADE`* |
| `question_text` | jsonb NN | (T) |
| `explanation` | jsonb NN | (T) shown on the result page |
| `sort_order` | int NN | |

### 4.9 `quiz_options`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `question_id` | uuid NN | FK → `quiz_questions(id)` `ON DELETE CASCADE`* |
| `option_text` | jsonb NN | (T) |
| `is_correct` | boolean NN | default false |
| `sort_order` | int NN | |

*Extra rule:* a **partial unique index** on `question_id WHERE is_correct` guarantees *at most one* correct option per question. The admin form checks *at least one*.

> \* **Cascade vs. history.** Once learners have attempted a quiz, its questions and options must not be removed, or old results would break. `quiz_attempt_answers` references them with `ON DELETE RESTRICT`, so the database refuses the delete. The admin screen therefore **archives** quizzes that have attempts instead of deleting them (FR-ADM-08). Questions of quizzes with no attempts can be deleted freely.

### 4.10 `lesson_progress`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid NN | FK → `profiles(id)` `ON DELETE CASCADE` |
| `lesson_id` | uuid NN | FK → `lessons(id)` `ON DELETE RESTRICT` |
| `last_viewed_at` | timestamptz NN | default `now()` — powers "Continue learning" |
| `completed_at` | timestamptz | null = opened but not finished |
| | | **UQ (`user_id`, `lesson_id`)** — one row per learner per lesson |

### 4.11 `scenario_attempts`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid NN | FK → `profiles(id)` `ON DELETE CASCADE` |
| `scenario_id` | uuid NN | FK → `scenarios(id)` `ON DELETE RESTRICT` |
| `safe_choices` | int NN | Number of steps where the learner picked a safe choice |
| `total_steps` | int NN | Steps in the scenario at the time |
| `completed_at` | timestamptz NN | default `now()` |

### 4.12 `quiz_attempts`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid NN | FK → `profiles(id)` `ON DELETE CASCADE` |
| `quiz_id` | uuid NN | FK → `quizzes(id)` `ON DELETE RESTRICT` |
| `score` | int NN | Number of correct answers |
| `total_questions` | int NN | |
| `percentage` | int NN | 0–100 |
| `passed` | boolean NN | `percentage >= pass_percentage` at submit time |
| `submitted_at` | timestamptz NN | default `now()` |

### 4.13 `quiz_attempt_answers`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `attempt_id` | uuid NN | FK → `quiz_attempts(id)` `ON DELETE CASCADE` |
| `question_id` | uuid NN | FK → `quiz_questions(id)` `ON DELETE RESTRICT` |
| `selected_option_id` | uuid NN | FK → `quiz_options(id)` `ON DELETE RESTRICT` |
| `is_correct` | boolean NN | Stored so history stays correct even if content is edited later |
| | | **UQ (`attempt_id`, `question_id`)** |

### 4.14 `badges`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `code` | text NN | UQ, e.g. `first_lesson`; used by code |
| `name` | jsonb NN | (T) |
| `description` | jsonb NN | (T) shown as "how to earn" |
| `icon` | text | Lucide icon name |
| `rule_type` | text NN | CHECK in (`lessons_completed`, `scenarios_completed`, `quizzes_passed`, `category_completed`, `perfect_quiz`) |
| `rule_value` | int NN | Threshold, e.g. 1 lesson, 3 quizzes |
| `category_id` | uuid | FK → `categories(id)`, only for `category_completed` |
| `sort_order` | int NN | |
| `is_active` | boolean NN | default true |

Proposed starting badges:

| Code | Rule | Example meaning |
|---|---|---|
| `first_lesson` | `lessons_completed` ≥ 1 | Finish your first lesson |
| `scenario_starter` | `scenarios_completed` ≥ 1 | Complete a scenario |
| `quiz_pass` | `quizzes_passed` ≥ 1 | Pass a quiz |
| `perfect_score` | `perfect_quiz` ≥ 1 | Score 100 % in any quiz |
| `category_<slug>` | `category_completed` for that category | Finish all lessons of a category |
| `safety_champion` | `quizzes_passed` ≥ 6 | Pass six different quizzes |

### 4.15 `user_badges`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid NN | FK → `profiles(id)` `ON DELETE CASCADE` |
| `badge_id` | uuid NN | FK → `badges(id)` `ON DELETE CASCADE` |
| `awarded_at` | timestamptz NN | default `now()` |
| | | **UQ (`user_id`, `badge_id`)** — a badge is earned once |

### 4.16 `resources`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `type` | text NN | CHECK in (`helpline`, `official_portal`, `guide`, `organisation`) |
| `name` | jsonb NN | (T) |
| `description` | jsonb NN | (T) |
| `phone` | text | e.g. a helpline number — **verified by faculty before publishing** |
| `website_url` | text | Official website; must start with `https://` |
| `is_featured` | boolean NN | default false — true = shown in "Where to report fraud" |
| `last_verified_on` | date NN | Shown to users |
| `sort_order` | int NN | |
| `status`, `reviewed_by`, `reviewed_on`, `created_by` | — | See §2.2 |
| `created_at`, `updated_at` | timestamptz | |

*Content note:* the national cyber-crime helpline and reporting portal are expected entries, but numbers and addresses must be **checked against official sources by the team and faculty** before they are entered.

---

## 5. Relationships Summary

| Relationship | Type | Meaning |
|---|---|---|
| `auth.users` → `profiles` | 1 : 1 | Every account has one profile |
| `categories` → `lessons` / `scenarios` / `quizzes` | 1 : many | A category groups its content |
| `lessons` → `scenarios`, `quizzes` | 1 : many (optional) | A scenario or quiz may point to a related lesson |
| `scenarios` → `scenario_steps` → `scenario_choices` | 1 : many : many | Story steps with choices |
| `quizzes` → `quiz_questions` → `quiz_options` | 1 : many : many | Quiz structure |
| `profiles` ↔ `lessons` via `lesson_progress` | many : many | Which learner finished which lesson |
| `profiles` ↔ `scenarios` via `scenario_attempts` | many : many | Attempts (a learner can attempt repeatedly) |
| `profiles` → `quiz_attempts` → `quiz_attempt_answers` | 1 : many : many | Attempts and the answer given to each question |
| `profiles` ↔ `badges` via `user_badges` | many : many | Earned badges |

---

## 6. Derived Data (calculated, not stored)

We do not store anything that can be computed, because stored numbers can become wrong.

| Value | How it is calculated |
|---|---|
| Overall lesson progress % | completed lessons by this user ÷ published, active lessons |
| Category progress % | the same, restricted to one category |
| Best quiz score | maximum `percentage` for this user and quiz |
| "Continue learning" | the most recently viewed lesson not yet completed, otherwise the next published lesson by `sort_order` |
| Badge progress ("2 of 3 quizzes") | counts from the attempt tables |
| Admin analytics | counts and averages grouped from the tables above |

---

## 7. Security: Row Level Security (RLS) Plan

RLS is switched on for **every** table (NFR-SEC-01). A table with RLS on and no policy allows *nothing*, so each table needs explicit rules.

`is_admin()` is a small helper function that checks whether the current user's `profiles.role` is `admin`.

| Table | Visitor (not logged in) | Learner | Admin |
|---|---|---|---|
| `profiles` | – | Read and update **own** row (not `role`) | Read all; update all |
| `categories` | Read where `is_active` | same | Full access |
| `lessons` | Read where `status = 'published'` | same | Full access |
| `scenarios`, `scenario_steps`, `scenario_choices` | – | Read published (steps/choices: only if the parent scenario is published) | Full access |
| `quizzes`, `quiz_questions`, `quiz_options` | – | Read published (children via parent) | Full access |
| `resources` | Read published | same | Full access |
| `badges` | Read where `is_active` | same | Full access |
| `lesson_progress` | – | Read / insert / update **own** rows | Read all |
| `scenario_attempts` | – | Read / insert **own** | Read all |
| `quiz_attempts`, `quiz_attempt_answers` | – | Read / insert **own** (answers via own attempt) | Read all |
| `user_badges` | – | Read / insert **own** | Read all |

**Extra database rules**

1. **Role lock:** a trigger rejects changes to `profiles.role` unless the requester is an admin or is using the SQL editor (needed to create the first admin).
2. **Publish gate:** the CHECK constraint in §2.2.
3. **Profile creation trigger:** on sign-up, create the `profiles` row from the sign-up form data, always with `role = 'learner'` regardless of what the form sends.
4. **`updated_at` trigger** on tables that have it.

**Known limitation:** the "insert own" policies mean a determined learner could insert a forged attempt for themselves; and the `is_correct` column of `quiz_options` is readable by logged-in users. Our pages never request it before submission. For a learning (non-graded) platform this is accepted. If needed later, scoring and badge awarding can be moved into database functions that run with elevated rights.

---

## 8. Indexes

Primary keys and `UNIQUE` columns are indexed automatically. Add indexes for the foreign keys and filters used by pages:

| Index | Why |
|---|---|
| `lessons (category_id, status, sort_order)` | Lesson list in a category |
| `scenarios (category_id, status)`, `quizzes (category_id, status)` | Lists by category |
| `scenario_steps (scenario_id, step_number)` (already unique) | Ordered steps |
| `quiz_questions (quiz_id, sort_order)`, `quiz_options (question_id, sort_order)` | Ordered questions and options |
| `lesson_progress (user_id)` | Dashboard |
| `quiz_attempts (user_id, quiz_id, submitted_at)` | Progress history |
| `scenario_attempts (user_id)` | Dashboard |
| `quiz_attempt_answers (question_id)` | "Most-missed question" analytics |

---

## 9. Migration and Seed Plan

| Item | Plan |
|---|---|
| **Migrations** | SQL files in `supabase/migrations/`, numbered in order: `001_tables.sql` (tables and constraints), `002_functions_triggers.sql`, `003_rls_policies.sql`, `004_indexes.sql`, `005_admin_save_functions.sql` (the all-or-nothing `save_quiz` / `save_scenario` functions used by the admin editors; they run with the caller's rights, so Row Level Security still applies), `006_admin_analytics.sql` (`admin_analytics()`: one admin-only call that counts everything on the admin overview inside the database, so the numbers stay correct beyond the API's 1000-row limit). Functions come before policies because the policies call `is_admin()`. Applied via the Supabase SQL editor (simplest); the Supabase CLI can be adopted later. `npm run test:db` runs all six files plus the seed in a temporary database and checks the security rules (built in Phase 2). |
| **Changing the schema** | Never edit an already-applied file. Add a new numbered file and tell the team in the pull request. |
| **Types** | Generate TypeScript types from the schema into `src/types/database.ts` after every migration. |
| **Seed** | `supabase/seed.sql` with 1–2 categories, a few lessons, one scenario and one quiz (all with English and sample Kannada/Hindi) so everyone can develop before the admin screens exist. |
| **First admin** | Sign up normally, then in the Supabase dashboard run an `UPDATE` on that user's `profiles.role`. |
| **Environments** | `dev` Supabase project (shared) and `prod` project (deployed site). The same migration files are applied to both. |
| **Real content** | Entered through the Admin dashboard, from the faculty-approved documents. |

---

## 10. Design Decisions and Alternatives

| Decision | Why | Alternative considered |
|---|---|---|
| **JSONB for translations** in the same row | Simple queries and admin forms; one row per item; matches how editors think ("this lesson, in three languages") | A `*_translations` table per content table: stricter, but about 8 more tables and much more complex forms |
| **Separate `scenario_*` and `quiz_*` tables** | Scenarios have feedback and a safe/unsafe idea; quizzes have one correct answer and a score. Separate tables keep each simple to understand | One shared "question" table with a type flag: fewer tables, but confusing rules |
| **`reviewed_by` as plain text** | Faculty don't need to log in | A `reviewers` table: more to build for no benefit here |
| **Progress calculated on demand** | Always correct | Storing counters: faster but can drift |
| **Single `role` column** | Only two roles in use | A roles-and-permissions table set: over-engineering |
| **`quiz_attempt_answers` stored** | Enables the review page and "most-missed question" analytics | Storing only the score: less data, but no review or analytics |
| **No `auth.users` copy (no email in profiles)** | Privacy; avoids the need for a privileged key | Copy email for admin convenience: rejected |
| **Scenario attempts store only the score** | Keeps the model small | Store each choice: richer analytics, extra table; listed as a limitation |
