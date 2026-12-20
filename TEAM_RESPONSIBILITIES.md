# CyberShield — Team Responsibilities

| | |
|---|---|
| **Document** | Division of work among the 3 team members |
| **Version** | 1.0 — Phase 1 draft, for review |
| **Date** | 2026-12-19 |
| **Related** | [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) · [PROJECT_PLAN.md](PROJECT_PLAN.md) · [REQUIREMENTS.md](REQUIREMENTS.md) |

> **Placeholders.** The names below are *Student A / B / C*. Replace them with real names and swap the areas if you prefer, based on strengths and interests. Keep the structure.

| Student | Name | Area |
|:--:|---|---|
| **A** | *(fill in)* | Platform, Data and Security Lead |
| **B** | *(fill in)* | Learning Experience, Design and Language Lead |
| **C** | *(fill in)* | Interactive Learning and Assessment Lead |

---

## 1. How the Work Is Divided

### 1.1 Principle: vertical ownership

Work is split by **feature area**, not by "frontend vs backend". Each student builds their features **from database to screen**, including the admin forms for their own content. This means:

- every student gains full-stack experience and can explain a complete feature in the viva;
- fewer hand-offs and less waiting for each other;
- each student's contribution is easy to show (pages, tables, tests, pull requests).

Shared building blocks (database schema, UI kit, language setup) are built **first** by one owner and used by all.

### 1.2 Ownership at a glance

| Area | A | B | C |
|---|:--:|:--:|:--:|
| Repository, CI, deployment (GitHub, Vercel) | **Owner** | | |
| Database schema, RLS, triggers, seed, generated types | **Owner** | review | review |
| Authentication, profile, route guards | **Owner** | | |
| Design system (theme, fonts, UI kit), accessibility | | **Owner** | |
| Language support (routing, message files, helper, switcher) | | **Owner** | |
| Landing, About, Privacy | | **Owner** | |
| Learning Centre (categories, lessons) | | **Owner** | |
| Resource Directory | | **Owner** | |
| Scenarios (player, summary, saving) | | | **Owner** |
| Quizzes (player, scoring, results, saving) | | | **Owner** |
| Learner dashboard | **Owner** | | |
| Progress page, charts, achievements, badge engine | **Owner** | | |
| Admin shell, users list, analytics, publish workflow | **Owner** | | |
| Admin CRUD: categories, lessons, resources | | **Owner** | |
| Admin CRUD: scenarios, quizzes | | | **Owner** |
| Test plan, test sheet, usability test | | | **Owner** |
| README, ER diagram, final report coordination | **Owner** | | |

---

## 2. Individual Responsibilities

### 2.1 Student A — Platform, Data and Security Lead

**Modules:** 2 (Registration & Login), 3 (Dashboard), 7 (Progress & Achievements), and the platform side of 10 (Admin).

| Responsibility | Details |
|---|---|
| **Project setup** | GitHub repository, branch protection, pull-request template, Next.js project, Vercel connection, GitHub Actions (lint, type-check, build, tests) |
| **Database** | All migration files, RLS policies, triggers (profile creation, role lock, `updated_at`), indexes, seed file, generated TypeScript types, ER diagram |
| **Authentication** | Register, login, logout, password reset, email callback, profile page, route guards for learner and admin areas |
| **Learner dashboard** | Summary cards, continue-learning, category progress, recent activity |
| **Progress and achievements** | Progress page, Recharts charts, badge rules (pure functions + unit tests), badge awarding, Achievements page |
| **Admin platform** | Admin layout and guard, user list, analytics page, publish workflow (status controls and the reviewer gate), archive behaviour, badge editing |
| **Security checks** | Negative RLS tests, repository secret scan, role-escalation test |
| **Documentation** | README, `.env.example`, migration guide, ER diagram |

**Key files and folders:** `supabase/`, `.github/`, `src/middleware.ts`, `src/lib/supabase/`, `src/lib/scoring/badges*`, `src/app/[locale]/(auth)/`, `(learner)/dashboard|progress|achievements|profile`, `(admin)/admin/` (layout, overview, users, badges).

**Backup for:** C's database interactions (attempts). **Learns from:** B on Tailwind/UI kit.

### 2.2 Student B — Learning Experience, Design and Language Lead

**Modules:** 1 (Landing), 4 (Learning Centre), 8 (Language Support), 9 (Resource Directory), and the content side of 10 (Admin CRUD for categories, lessons, resources).

| Responsibility | Details |
|---|---|
| **Design system** | Tailwind theme (navy/teal), fonts, typography scale, UI kit (Button, Input, Card, Alert, ProgressBar, Tabs, Header, Footer…), design consistency across all pages |
| **Language support** | i18n routing, `messages/*.json`, `localized()` helper with English fallback, language switcher, key-parity check script, font handling for Kannada/Devanagari |
| **Public pages** | Landing, About, Privacy |
| **Learning Centre** | Categories, category page, lesson page (Markdown rendering, previous/next, reviewed-by line, mark-complete button UI), search and filters |
| **Resource Directory** | Directory page, "Where to report fraud" section, filtering, tap-to-call |
| **Admin content forms** | Categories, lessons (Markdown textarea with preview), resources; reusable **translatable-field** component (EN/KN/HI with completeness indicator) that C also uses |
| **Accessibility lead** | Contrast checks, keyboard and focus review, Lighthouse accessibility reports, text-size control |
| **Performance** | Lighthouse performance checks and fixes |

**Key files and folders:** `messages/`, `src/lib/i18n/`, `src/components/ui|layout|learning|admin`, `src/app/[locale]/page.tsx`, `(public)/`, `(admin)/admin/categories|lessons|resources`.

**Backup for:** A's UI-heavy tasks. **Learns from:** A on Supabase queries and Server Actions.

### 2.3 Student C — Interactive Learning and Assessment Lead

**Modules:** 5 (Scenarios), 6 (Quizzes), and the assessment side of 10 (Admin CRUD for scenarios and quizzes). Also **QA lead**.

| Responsibility | Details |
|---|---|
| **Scenario engine** | Scenario list, step-by-step player, channel mock-ups (SMS, WhatsApp, email, call, website) with "Example only" labels, feedback panel, summary page, saving attempts |
| **Quiz engine** | Quiz list, one-question-at-a-time player, progress indicator, review-before-submit, **server-side scoring** (Server Action), result page with explanations, saving attempts and answers |
| **Scoring logic** | `scoreQuiz`, `scoreScenario` as pure functions with unit tests |
| **Admin assessment forms** | Scenario editor (steps and choices), quiz editor (questions and options, correct answer, explanation) with validation rules (≥ 1 safe choice per step, exactly one correct option per question) |
| **Content templates** | Lesson / scenario / quiz / resource templates agreed with faculty; checklist for content quality (tone, fictional names, no real links) |
| **QA and testing** | Test plan, manual test sheet (≥ 25 cases), bug tracking, usability test sessions (≥ 5 users incl. 2 seniors), cross-browser table |

**Key files and folders:** `src/lib/scoring/`, `src/lib/actions/` (quiz and scenario actions), `src/components/scenario|quiz`, `src/app/[locale]/(learner)/scenarios|quizzes`, `(admin)/admin/scenarios|quizzes`, `src/tests/`.

**Backup for:** B's language tasks. **Learns from:** A on database/RLS; B on UI kit.

---

## 3. Shared Responsibilities (all three)

| Area | What everyone does |
|---|---|
| **Content** | Each student is **category owner** for two categories and writes the English lesson, scenario and quiz drafts for them, then enters them in the admin dashboard (see §4) |
| **Translation** | Each student translates or arranges translation (by language skills), and arranges a fluent reviewer; names recorded |
| **Code review** | Every pull request is reviewed by a teammate (see §5) |
| **Testing** | Everyone writes test cases for their own features and fixes their own bugs |
| **Documentation** | Everyone updates the docs for their area; contributes to the final report |
| **Demo** | Each student presents their own area and can answer questions about the whole system |

### 3.1 Content ownership

| Categories | Content owner |
|---|---|
| 1. UPI and Online Payment Fraud · 2. Phishing: SMS, Email and Fake Links | **A** |
| 3. OTP, Phone Calls and Fake Authorities · 4. Social Media, Job and Lottery Scams | **B** |
| 5. Online Shopping and Fake Websites · 6. Passwords, Privacy and Safe Habits | **C** |

Each owner delivers for each category: ≥ 2 lessons, ≥ 1 scenario (≥ 3 steps), ≥ 1 quiz (≥ 8 questions), and suggests relevant resources. Faculty review happens per category.

---

## 4. Estimated Workload Balance

Rough share of total effort (the planning documents count as shared work). Revisit at Review 1.

| Student | Build work | Content | QA / docs | Approx. total |
|:--:|---|---|---|:--:|
| **A** | Setup, DB, auth, dashboard, progress, admin platform | 2 categories | README, ER diagram, security checks | ~33 % |
| **B** | Design system, i18n, public pages, learning, resources, admin forms | 2 categories | Accessibility, performance | ~33 % |
| **C** | Scenarios, quizzes, scoring, admin forms | 2 categories | Test plan, test sheet, usability test | ~33 % |

**Load profile over time:** A is heaviest in Weeks 2–3 (foundation) and 7–9; B is heaviest in Weeks 2–6 (shared UI, language, public pages) and again in Weeks 9–10 (accessibility); C is heaviest in Weeks 5–8 and 11–12 (QA). In quieter weeks, take over review, content entry and translation tasks.

---

## 5. Working Agreements

### 5.1 Git workflow

| Rule | Details |
|---|---|
| **Branches** | `main` is always deployable and protected. Work on short-lived branches named `feature/<area>-<short-name>` (e.g. `feature/quiz-player`) or `fix/<short-name>`. |
| **Pull requests** | One small pull request per feature or fix (aim for under ~400 changed lines). Fill the PR template: what changed, requirement IDs, screenshots (all 3 languages if text changed), how to test. |
| **Reviews** | At least one teammate approves before merging. **Review pairs:** A reviews B · B reviews C · C reviews A. Any change to RLS or migrations also needs a second look from one more member. |
| **Commits** | Short, clear messages in the present tense, e.g. `Add quiz result page`. Commit often. |
| **Merging** | The author merges after approval and green checks. Delete the branch afterwards. |
| **Sync** | `git pull` from `main` at the start of every work session. |
| **Never commit** | `.env.local`, keys, passwords, large binaries |

### 5.2 Avoiding conflicts

- Stay inside your **key folders** (section 2). To change a shared file (`globals.css`, a UI-kit component, message files, migrations), tell the team first or open a small PR just for that change.
- **Message files:** add keys under your own section (e.g. `"quiz": {...}`) to keep merges simple.
- **Database changes:** only via new numbered migration files; announce them in the team chat; A applies them to the shared `dev` project and regenerates types.

### 5.3 Communication

| What | How |
|---|---|
| Daily questions | Team chat group |
| Planning | 30-minute meeting at the start of each week: review the board, pick tasks, flag blockers |
| Check-in | 15 minutes mid-week |
| Weekly demo | Last working day of the week: each member shows what they merged |
| Decisions | Write the decision and the reason in the repository (a short note in the PR or an issue) |
| Stuck for more than 2 hours | Ask a teammate or faculty; don't stay stuck silently |

### 5.4 Task tracking

GitHub Issues + a Projects board with columns **To do → In progress → In review → Done**. Each issue has: requirement ID(s), owner, phase label, and an acceptance checklist.

### 5.5 Definition of Done (copy of the roadmap rule)

A feature is done when it (1) meets its requirement IDs, (2) works in English, Kannada and Hindi with no hard-coded text, (3) works at 360 px and 1440 px and by keyboard, (4) passes lint, type-check and build, (5) is reviewed, merged and checked on the preview link, (6) has a test case recorded.

---

## 6. Week-by-Week Swim Lanes (planning view)

| Week | Student A | Student B | Student C |
|:--:|---|---|---|
| 1 | Planning docs; confirm reviewer and dates | Planning docs; confirm translators | Planning docs; content templates |
| 2 | Repo, CI, Vercel, Supabase, migrations 001–002 | Theme, fonts, UI kit (first 6 components) | Scoring functions + unit tests; mock data prototypes |
| 3 | RLS + triggers, auth pages, route guards, README | UI kit complete, i18n routing, message files, language switcher | Scenario and quiz player prototypes; draft Category 5–6 content |
| 4 | Profile page, learner layout, mark-complete action | Landing, About, Learning Centre pages | Connect scenario list/player to DB |
| 5 | Admin shell, user list | Lesson page, resources page; translatable-field component | Scenario summary + saving; quiz list and player |
| 6 | Dashboard (cards, continue learning) | Admin CRUD: categories, lessons | Quiz scoring action, result page; **early senior-user check** |
| 7 | Progress page + charts | Admin CRUD: resources; lesson preview | Admin CRUD: quizzes |
| 8 | Badge engine, Achievements page | Search and filters; accessibility pass 1 | Admin CRUD: scenarios |
| 9 | Publish workflow, archive, analytics | Content entry (categories 3–4); translation | Content entry (categories 5–6); test sheet draft |
| 10 | Content entry (1–2); Lighthouse fixes; **feature freeze** | Accessibility pass 2; responsive polish; text-size control | Bug triage; polish; start full test run |
| 11 | Security checks; README; ER diagram | Performance fixes; user guide | Full test run; usability test with ≥ 5 users |
| 12 | Final fixes; report sections | Final fixes; report sections; slides | Test report; demo rehearsal lead |

---

## 7. Individual Contribution and Evaluation

Many colleges evaluate each student separately. To make this fair and visible:

| Evidence | Where it comes from |
|---|---|
| Pull requests authored and reviewed | GitHub insights |
| Modules owned, with demo | Section 2 ownership |
| Tables, pages and tests written | Repo history |
| Content entered and translated | Database (`created_by`), content sheet |
| Viva readiness | Each member prepares to explain **their own area in depth** and the **whole architecture at overview level** |

**Cross-training sessions (30 minutes each, Weeks 4, 7, 10):** each student walks the others through their area (A: database and auth; B: i18n and UI kit; C: scoring and scenario/quiz flow). This also protects the project if someone is unavailable.

---

## 8. Decision Rights and Conflict Handling

| Situation | Rule |
|---|---|
| Decision inside someone's area | The **area owner** decides after listening to feedback |
| Decision affecting several areas (database shape, shared components, new library) | **Majority of 3**; record the decision |
| Disagreement persists | Write the options and trade-offs, ask the faculty guide |
| New feature idea | Add as an issue labelled `idea`; discuss at the weekly meeting; it must pass the requirements and cut-line check before work begins |
| Someone falls behind | Raise it at the check-in as early as possible; the team moves tasks or drops cut-line items together |
