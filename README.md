# CyberShield

**Cyber Safety and Digital Fraud Awareness Platform** — an interactive educational web app that teaches students, senior citizens and the general public how to recognise and respond to digital fraud, in **English, Kannada and Hindi**.

> CyberShield is for **learning and awareness**. Its scam checker looks for warning signs in a message or link that you paste in. It cannot prove that something is safe or that something is a scam, it never opens the link, and it is not a security scanner for other websites. See [docs/SCAM_DETECTION.md](docs/SCAM_DETECTION.md).

Planning documents: [PROJECT_PLAN](PROJECT_PLAN.md) · [REQUIREMENTS](REQUIREMENTS.md) · [DATABASE_DESIGN](DATABASE_DESIGN.md) · [DEVELOPMENT_ROADMAP](DEVELOPMENT_ROADMAP.md) · [TEAM_RESPONSIBILITIES](TEAM_RESPONSIBILITIES.md)

## Status

| Phase | State |
|---|---|
| 1 Planning | Done and approved |
| 2 Foundation | **Built in this repository** (see "What exists today"). Needs a real Supabase project and a GitHub/Vercel connection to be fully exercised. |
| 3 Learning Centre | **Built in this repository.** Needs a Supabase project (with `supabase/seed.sql` loaded) to show real lessons. |
| 4 Scenarios and Quizzes | **Built in this repository** (learner side and admin editing screens). Needs a Supabase project to run with real data. |
| 5 Progress, Achievements, Dashboard | **Built in this repository.** Needs a Supabase project to run with real data. |
| 6 Admin completion | **Built in this repository.** Needs a Supabase project (run migrations 006 and 007 too) to run with real data. |
| 7 Content, translation and polish | **Tools and polish built in this repository** (text size, print view, loading state, Content readiness report, accessibility and responsive checks). **Entering and translating the real content, native-speaker review and faculty stamps are the team's tasks** and are not done. |
| 8 Testing, documentation, demo | **Documents and automated checks built in this repository** (security check, test sheet, requirement status, user guide, demo guide, evidence index). **Running the manual tests, the usability test, cross-browser checks, the live-site Lighthouse runs, the report, slides and rehearsals are the team's tasks** and are not done. |

## What exists today (Phases 2 to 8)

- Next.js 16 (App Router) + TypeScript (strict) + Tailwind CSS 4, 18 px base text, navy/teal theme
- Language routing `/en`, `/kn`, `/hi`, a language switcher, interface text in `messages/*.json`, English fallback helper for database content
- Supabase connection, a `proxy.ts` that refreshes the login session and redirects visitors away from learner/admin pages
- Register, log in, log out, forgot/reset password (Server Actions with validation, errors shown in the user's language)
- Learner area and admin area guards (the admin check needs `role = 'admin'`)
- UI kit: Button, TextField, PasswordField, SelectField, Card, Alert, Badge, ProgressBar, EmptyState, header, footer, mobile menu
- Scam checker: message and link checkers (rule-based, English, Hindi and Kannada), risk score, saved history, feedback, scam reports and an admin review page
- Database: 7 SQL migrations (19 tables, Row Level Security, triggers, admin save and analytics functions) and sample seed data
- **Phase 3:** Learning Centre (topics, lesson list, lesson page with safe Markdown, previous/next, "reviewed by" line, search and audience/level filters), Resource Directory with "Where to report fraud", About and Privacy pages, topics on the home page, "Mark lesson complete", Profile page (name, language, age group, change password), admin area with side menu, overview counts and a read-only learner list (no emails)
- **Phase 4:** Scenarios (list, step-by-step player with SMS / WhatsApp / email / call / website / social mock-ups, feedback after each choice, summary, saved attempts) and Quizzes (list, one question at a time with back/forward, server-side scoring, result page with your answer, the correct answer and an explanation). Correct answers are never sent to the browser while a quiz is open.
- **Admin editing (Phase 4):** Admin → Quizzes and Admin → Scenarios list everything (including drafts), with New and Edit screens. One language bar switches every field between English, Kannada and Hindi and shows how many fields each language still needs. Saving is all-or-nothing; publishing needs a reviewer name and date.
- **Phase 7:** text-size buttons in the header (normal / large / extra large, remembered in the browser, no flash on load), "Print this lesson" (plain black-on-white page without menus), a friendly loading message, and **Admin → Content readiness**: published counts against the launch targets (6 topics, 12 lessons, 6 scenarios, 6 quizzes, 8 resources), translation coverage per language against the 80 % target, published items missing reviewer details, and a to-do list of items still missing Kannada or Hindi text (each links to its editor)
- **Phase 8:** `npm run check:security` (no keys in the repository, service-role key unused, RLS on every table, safe external links; also runs in CI), and a `docs/` folder: [TEST_PLAN](docs/TEST_PLAN.md) (29 manual test cases, usability sheet, browser table), [REQUIREMENTS_STATUS](docs/REQUIREMENTS_STATUS.md) (every requirement with status), [USER_GUIDE](docs/USER_GUIDE.md) (learners and admins), [DEMO_GUIDE](docs/DEMO_GUIDE.md) (pre-demo checklist, 10-minute script, likely questions), [EVIDENCE](docs/EVIDENCE.md) (proof for EO-1 to EO-14, test report, report and slide outlines), [FINAL_REPORT](docs/FINAL_REPORT.md) (first draft of the project report, with blanks for the team's own results)
- Pure, unit-tested logic: quiz scoring, scenario scoring, badge rules, progress calculations, translation fallback, lesson search and filters, Markdown safety
- Checks: lint, type-check, formatting, message-key parity, 138 unit tests, 74 database tests, GitHub Actions workflow

## Getting started (about 20 minutes)

You need **Node.js 20.19 or newer** and a free [Supabase](https://supabase.com) account.

### 1. Install

```bash
npm install
```

### 2. Create the Supabase `dev` project

In the Supabase dashboard create a project (name it `cybershield-dev`). The whole team shares this one project during development. Use a *separate* project for the deployed demo.

### 3. Add your settings

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the project URL and the **public (publishable / anon)** key from *Project Settings → API*. Never put the secret / `service_role` key anywhere in this project, and never commit `.env.local`.

### 4. Create the database

In the Supabase dashboard open **SQL Editor**, then paste and run these files **in this order**:

1. `supabase/migrations/001_tables.sql`
2. `supabase/migrations/002_functions_triggers.sql`
3. `supabase/migrations/003_rls_policies.sql`
4. `supabase/migrations/004_indexes.sql`
5. `supabase/migrations/005_admin_save_functions.sql`
6. `supabase/migrations/006_admin_analytics.sql`
7. `supabase/migrations/007_scam_detection.sql` (scam checker history, feedback and reports)
5. `supabase/seed.sql` (sample content, development project only)

Then run this check; it must return no rows:

```sql
select tablename from pg_tables where schemaname = 'public' and not rowsecurity;
```

### 5. Allow the email links

*Authentication → URL Configuration*: set **Site URL** to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to **Redirect URLs** (add your Vercel address too after deploying).

The built-in Supabase email sender is limited and meant for testing. For demos you can switch off *Authentication → Sign In / Providers → Email → Confirm email*, or connect your own email provider.

### 6. Start the app

```bash
npm run dev
```

Open <http://localhost:3000>. Register an account.

### 7. Make yourself an admin

Registered users are always `learner`. To create the first admin, run this in the SQL Editor (replace the email):

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site locally |
| `npm run build` | Production build (what Vercel runs) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run format` / `format:check` | Prettier: fix / check formatting |
| `npm test` | Unit tests (scoring, badges, translations) |
| `npm run test:db` | Runs the SQL migrations in a temporary database and checks the security rules. No Supabase account needed. |
| `npm run check:messages` | Checks that English, Kannada and Hindi text files have the same keys |
| `npm run check:security` | Checks the repository for secret keys, the service-role key, missing Row Level Security and unsafe links |
| `npm run check` | All of the above. Run it before opening a pull request. |
| `npm run gen:types` | Generates database types (needs the Supabase CLI and `SUPABASE_PROJECT_ID`) |

## Folder guide

```
messages/            Interface text: en.json, kn.json, hi.json
supabase/migrations/ Numbered SQL files (the database structure)
supabase/seed.sql    Sample content for development
scripts/             check-messages.mjs, check-db.mjs
src/proxy.ts         Language redirect + login refresh + login guard (called "middleware" in older Next.js)
src/app/[locale]/    All pages. (site)/ holds header+footer pages; (public) (auth) (learner) (admin) are route groups
src/components/ui/   Reusable UI kit
src/components/auth/ Login, register, forgot, reset forms
src/lib/i18n/        Languages, dictionary loading, localized() helper
src/lib/supabase/    Supabase clients (browser, server, proxy)
src/lib/actions/     Server Actions (things that WRITE data)
src/lib/scoring/     Pure logic: quiz, scenario, badges, progress
src/lib/validation/  zod schemas shared by forms and actions
src/tests/           Unit tests
```

## How to...

**Add interface text.** Add the same key to all three files in `messages/`, then run `npm run check:messages`. Never write visible text directly in a component.

**Show translated database content.** Translatable columns hold `{"en": "...", "kn": "...", "hi": "..."}`. In a page: `t(lesson.title, locale)` or `localized(lesson.body, locale)` (which also tells you if English was used as a fallback, so you can show the notice `common.fallbackNotice`).

**Change the database.** Never edit a file that has already been run. Add a new numbered file in `supabase/migrations/` (for example `008_...sql`), run it, tell the team, and regenerate types.

**Protect a new page.** Put it inside `(learner)` (login needed) or `(admin)` (admin only). Add its first path segment to `PROTECTED_PREFIXES` in `src/proxy.ts`.

## Notes for the team

- **This Next.js version is newer than most tutorials.** `middleware.ts` is now `proxy.ts`, and the official docs ship inside the package: read `node_modules/next/dist/docs/` before relying on a tutorial. `AGENTS.md` says the same.
- **Cache Components is switched off** in `next.config.ts` on purpose (simpler for a student project). See PROJECT_PLAN.md §3.2.
- **Kannada and Hindi texts are first drafts** and must be reviewed by a fluent speaker before publishing (requirement NFR-I18N-04).
- **Seed content is not faculty-approved.** Real content is entered through the Admin dashboard after review.
- **Contrast** of the palette was calculated; the figures are in the comment at the top of `src/app/globals.css`.

## Deploying (Vercel)

1. Push the repository to GitHub and import it in Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (from the **production** Supabase project) in Vercel *Settings → Environment Variables*. Optionally `NEXT_PUBLIC_SITE_URL`.
3. Run the migrations on the production Supabase project (without `seed.sql`).
4. Add the Vercel address to the Supabase *Site URL* and *Redirect URLs*.
