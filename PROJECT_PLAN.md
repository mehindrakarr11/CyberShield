# CyberShield — Project Plan

| | |
|---|---|
| **Project** | CyberShield |
| **Title** | Cyber Safety and Digital Fraud Awareness Platform |
| **Document** | Master plan: analysis, technical decisions, architecture, pages, folder structure, outcomes, limitations |
| **Version** | 1.0 — Phase 1 draft, for review |
| **Date** | 2026-12-19 |
| **Team** | 3 students, B.E. Computer Science & Business Systems (CSBS), 5th semester |
| **Related** | [REQUIREMENTS.md](REQUIREMENTS.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md) · [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) · [TEAM_RESPONSIBILITIES.md](TEAM_RESPONSIBILITIES.md) |

> **Status:** Planning only. No application code has been written and no dependencies have been installed. Everything below is a proposal for the team and faculty to review.

---

## 1. Project at a Glance

| | |
|---|---|
| **Goal** | Help students, senior citizens and the general public recognise and respond to digital fraud |
| **Method** | Structured lessons → interactive scenarios → quizzes → progress and badges |
| **Languages** | English, Kannada (ಕನ್ನಡ), Hindi (हिन्दी) |
| **Type** | Educational awareness website. **Not** a scanner, detector or security-testing tool |
| **Users** | Visitors, Learners, Admins (see REQUIREMENTS.md §3) |
| **Content rule** | Only faculty-approved content is published |
| **Stack** | Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (Auth + PostgreSQL) · Recharts · Lucide React · GitHub · Vercel |

---

## 2. Analysis of the Requirements

### 2.1 The problem

Digital fraud (UPI/payment fraud, phishing SMS, fake bank calls, lottery and job scams) hits people who simply don't know the warning signs. Senior citizens and first-time smartphone users are especially exposed, and many are more comfortable in Kannada or Hindi than in English. Good advice exists but is scattered, text-heavy and rarely practised.

### 2.2 What CyberShield does about it

People learn best by *doing*. So each topic follows a three-step path:

1. **Learn** — a short, structured lesson.
2. **Practise** — a scenario where you make decisions in a realistic (but fake) situation and get instant feedback.
3. **Test** — a quiz that shows what you remember and explains every answer.

Progress and badges keep learners coming back. An Admin dashboard lets the team add and translate content without changing code.

### 2.3 Key design drivers (these shape every decision below)

| Driver | What it means for the design |
|---|---|
| **Senior-friendly** | Big text, simple menus, plain language, no timers, labelled icons. This is a *requirement*, not decoration. |
| **Multilingual from day one** | Language can't be "added later". The database and URLs are designed for three languages from the start. |
| **Faculty-approved content** | A built-in review step: content can't be published without a reviewer's name and date. |
| **Safe by design** | A fraud-awareness site must itself be trustworthy: never ask for bank details or OTPs, no real malicious links in examples. |
| **Student mini-project** | Small team, one semester. Prefer fewer moving parts, even if a "bigger" solution would scale further. |

### 2.4 Module summary

| # | Module | Core idea | Complexity |
|---|---|---|:--:|
| 1 | Landing Page | Explains purpose, sends people to learn or register | Low |
| 2 | Registration & Login | Supabase Auth + a `profiles` table | Medium |
| 3 | Learning Dashboard | Personal progress summary | Medium |
| 4 | Learning Centre | Categories → lessons | Medium |
| 5 | Interactive Scenarios | Step-by-step decisions with feedback | High |
| 6 | Quiz & Assessment | Multiple choice, server-side scoring | High |
| 7 | Progress & Achievements | Calculated progress, rule-based badges | Medium |
| 8 | Language Support | UI messages + translated content | High (cross-cutting) |
| 9 | Resource Directory | Verified helplines and portals | Low |
| 10 | Admin Dashboard | Content CRUD, review workflow, analytics | High |

---

## 3. Technology Decisions (explained simply)

### 3.1 The fixed stack

| Technology | What it is | Why we use it here |
|---|---|---|
| **Next.js (App Router)** | A framework built on React that creates web pages, handles page addresses (routing) and runs some code on the server. | One project holds the website *and* the server-side code (forms, saving results). No separate backend to build or host. |
| **TypeScript** | JavaScript with types. | Catches mistakes (e.g. a misspelt database column) *before* the code runs. Very helpful with 3 people editing one codebase. |
| **Tailwind CSS** | Styling by adding small utility classes directly in the markup. | Fast to build, easy to keep a consistent design (colours and sizes defined once). |
| **Supabase** | A hosted service that gives us user login, a PostgreSQL database and security rules in one place. | Removes the need to write our own login system or API server. Free tier is enough for a college project. |
| **PostgreSQL** | A relational database (tables with relationships). | Our data is naturally relational (users → attempts → quizzes → questions). Provides JSONB for multilingual text. |
| **Recharts** | A React chart library. | Progress and analytics charts. Loaded only on pages that need it. |
| **Lucide React** | A set of clean, consistent icons. | Icons are always shown *with* a text label for accessibility. |
| **GitHub** | Code storage and teamwork (branches, pull requests, reviews). | Evidence of each member's contribution; enables automatic checks. |
| **Vercel** | Hosting made for Next.js. | Deploys automatically from GitHub; gives a preview link for every pull request. |

### 3.2 Decisions we are making inside the stack

| Decision | Choice | Beginner-friendly reasoning |
|---|---|---|
| **Backend** | **No separate backend.** Next.js Server Components and Server Actions talk directly to Supabase. | Fewer things to build, host and debug. The browser never needs to call a custom API we wrote. |
| **Security** | **Row Level Security (RLS)** in the database as the real protection, plus route guards in Next.js for convenience. | Hiding a button is not security. RLS means that even if someone calls the database directly, they can only see or change what their role allows. |
| **ORM** | **None.** Use the Supabase JavaScript client and generated TypeScript types. | An ORM (Prisma, Drizzle) is one more tool to learn. Generated types give us most of the safety. |
| **Translations of content** | Translatable text columns are **JSONB**: `{"en": "...", "kn": "...", "hi": "..."}` in the same row. | One row per lesson/question keeps admin forms and queries simple. The alternative (a separate translation table per content table) would roughly double our table count and make admin forms harder. Trade-off: the database can't enforce that each language exists, so we check in code (and require `en`). |
| **Translations of interface text** | JSON message files `messages/en.json`, `kn.json`, `hi.json` and a small i18n library (see §3.3). | Standard approach; keeps text out of components. |
| **Language in the URL** | `/en/...`, `/kn/...`, `/hi/...` | Shareable links ("send this lesson in Kannada to my parents"), correct `lang` attribute for screen readers and search engines. |
| **Lesson body format** | **Markdown** stored in the database | Admins can write headings and bullet lists without HTML. Rendered safely (no raw HTML). |
| **Quiz scoring** | In a **Server Action** (server-side), not in the browser | The correct answers are never sent to the browser while the quiz is being taken. |
| **Badges** | Rule-based, checked in a Server Action after progress changes | Simple and testable. A database function would be more tamper-proof but harder for beginners (see limitations). |
| **Progress %** | **Calculated**, not stored | "Lessons completed ÷ published lessons" is always correct; a stored number can go out of date. |
| **Deleting content** | Archive instead of delete once learners have used it | Keeps quiz history intact. |
| **Content approval** | Status flow + reviewer name/date enforced by a database rule | Meets the "faculty-approved content" requirement in a way that can be shown to evaluators. |
| **Admin accounts** | Normal sign-up, then the team sets `role = 'admin'` in the Supabase dashboard | No risky "become admin" feature to build or secure. |
| **Cache Components** | **Switched off** (`next.config.ts`). The Next.js 16 starter enables it by default. | It requires every page that reads cookies or the database to be wrapped in `<Suspense>`, which is extra complexity. Our pages are simply rendered on request. |
| **Middleware file name** | `src/proxy.ts` | In Next.js 16 "middleware" was renamed "proxy". Same job. |
| **Environments** | Two Supabase projects: `dev` (shared by team) and `prod` (used by the deployed site) | Mistakes during development can't damage demo data. |

### 3.3 Small additions beyond the stack (approved; installed in Phase 2)

> **Change made in Phase 2:** `next-intl` was **not** installed. Next.js 16's own documentation shows a simple dictionary approach (a JSON file per language and a small loader), which needs no extra library and is easier for beginners to follow. It is what the project now uses (`src/lib/i18n/`). The other four additions were installed, plus `server-only`, `prettier` and `@electric-sql/pglite` (used only by the database test script).

Not installed now. Each is small and has a clear reason.

| Library | Purpose | Why not do without it |
|---|---|---|
| `@supabase/supabase-js` + `@supabase/ssr` | Official Supabase client and cookie handling for Next.js | Required to connect Next.js to Supabase safely |
| ~~`next-intl`~~ | *(not used, see note above)* | Replaced by a ~60-line dictionary loader |
| `react-markdown` | Safely turn Markdown lesson text into HTML | Avoids writing our own parser and avoids raw-HTML risks |
| `zod` | Validate form input (shared between browser and server) | One schema is used on both sides |
| `vitest` | Run automated tests on scoring and badge logic | Needed for NFR-TEST-02 |

### 3.4 Deliberately **not** used

Redux or other state libraries (React state is enough), a separate Node/Express API, an ORM, GraphQL, microservices, Docker, Storybook, a CMS, an AI/LLM feature, and real-time features. Each would add learning cost without helping the project goals.

> Version note: Next.js, Tailwind and Supabase change quickly (for example, how route-guard middleware is named and how API keys are labelled). In Phase 2 the team should follow the **current official setup guides** rather than older tutorials.

---

## 4. System Architecture

### 4.1 Big picture

```mermaid
flowchart LR
    U["Browser<br/>(phone or laptop)<br/>Visitor / Learner / Admin"] -->|HTTPS| V

    subgraph V["Vercel: Next.js application"]
        MW["Middleware<br/>language, session refresh,<br/>route guard"]
        SC["Server Components<br/>pages that read data"]
        CC["Client Components<br/>quiz and scenario players,<br/>charts, language switcher"]
        SA["Server Actions<br/>save progress, score quiz,<br/>admin create / edit"]
    end

    V -->|"supabase client,<br/>using the user's login"| S

    subgraph S["Supabase"]
        AU["Auth<br/>users, sessions,<br/>email verification"]
        DB[("PostgreSQL<br/>tables + Row Level Security")]
    end
```

**Layers in one sentence each**

- **Browser:** shows the page and runs the interactive parts (quiz player, charts).
- **Next.js on Vercel:** builds pages on the server, checks who the user is, and runs "Server Actions" (functions that save data).
- **Supabase:** knows who is logged in (Auth) and stores all data (PostgreSQL). Its **RLS rules** decide what each role can read or write.

### 4.2 How a request flows

**A. A visitor reads a lesson (`/kn/learn/upi-fraud/fake-collect-request`)**

1. Middleware sees the `/kn` prefix and sets the language to Kannada.
2. The lesson page (a Server Component) asks Supabase for the lesson by its slug. RLS lets visitors read only `published` lessons.
3. The page picks the Kannada text from each JSONB field (falls back to English if missing) and sends finished HTML to the browser.

**B. A learner submits a quiz**

1. The quiz player (Client Component) collects the selected option for each question.
2. On submit, it calls a **Server Action** with the answers.
3. The action checks the user is logged in, loads the correct options from the database, calculates the score, saves one `quiz_attempts` row and the `quiz_attempt_answers` rows, checks badge rules, and returns the result.
4. The browser shows the result page.

**C. An admin publishes a lesson**

1. The admin form (validated with `zod`) calls a Server Action.
2. The action checks the user is an admin; the database independently checks RLS and the rule "published ⇒ reviewer name and date present".
3. If the database rejects it, the admin sees a friendly message ("Please add the faculty reviewer's name and date before publishing").

### 4.3 Authentication and authorisation

- **Login:** email + password through Supabase Auth. Supabase stores a session in cookies; the `@supabase/ssr` helper keeps it working across Server Components and middleware.
- **On the server we always ask `getUser()`** to verify the session with Supabase (the recommended approach) rather than trusting a cookie blindly.
- **Profiles:** every Auth user has one row in `profiles` (name, language, age group, **role**). A database trigger creates it at sign-up.
- **Two layers of protection:**
  1. *Route guard (convenience):* the layout of `(learner)` and `(admin)` pages checks login/role and redirects.
  2. *RLS (real security):* the database refuses forbidden reads and writes, whatever the front end does.
- **Role protection:** a rule in the database stops anyone except an admin (or the SQL editor used by the team) from changing the `role` column.
- **Keys:** the browser gets only Supabase's public key. We never use the "service role" (super-user) key in this project.

### 4.4 Multilingual design

| What | Where it lives | How it is chosen |
|---|---|---|
| Buttons, menus, form labels, error messages | `messages/en.json`, `kn.json`, `hi.json` | By the `[locale]` part of the URL |
| Categories, lessons, scenarios, quizzes, badges, resources | JSONB columns in the database, e.g. `title = {"en": "...", "kn": "...", "hi": "..."}` | A helper `localized(field, locale)` returns the right text or falls back to English |
| Fonts | Inter (English), Noto Sans Kannada, Noto Sans Devanagari | Loaded with Next.js font support; font stack chosen by language |
| Saved preference | `profiles.preferred_language` (logged in) / cookie (guest) | Used when someone opens `/` without a language |

Rules: no hard-coded text in components; all three message files must have identical keys (a small script checks this); layouts must tolerate longer text.

### 4.5 Content workflow

```
Faculty content (document)  →  Student enters it in Admin (status: Draft)
→  Faculty / peer reviews (status: Pending review)
→  Reviewer name + date recorded  →  Publish (status: Published)
→  Later changes: edit → review again → publish.   Retire: Archived.
```

The database refuses to mark content `published` unless reviewer name and date are filled in.

### 4.6 Environments and deployment

| Environment | Purpose | Details |
|---|---|---|
| **Local** | Daily development | `npm run dev` on each student's laptop, connected to the shared **dev** Supabase project |
| **Preview** | Review each pull request | Vercel creates a unique link per pull request |
| **Production** | The demo / final site | `main` branch → Vercel, connected to the **prod** Supabase project |

GitHub Actions runs *lint → type-check → build → unit tests* on each pull request. Secrets (Supabase URL and key) live in Vercel settings and local `.env.local` files, never in the repository; `.env.example` lists the variable names only.

---

## 5. Design System Summary

A professional SaaS look: clean white space, cards, one strong navy, one calm teal.

| Item | Decision |
|---|---|
| **Primary (navy)** | Deep navy for header, headings and primary text on light backgrounds (starting point `#0B2545`) |
| **Accent (teal)** | Teal for buttons, links and highlights. Use a darker teal (e.g. Tailwind `teal-700`) wherever text sits on it or it is text on white, to keep enough contrast |
| **Backgrounds** | White cards on a very light grey-blue page background |
| **Status colours** | Green = safe / success, Amber = caution, Red = unsafe / error. **Always paired with an icon and text**, never colour alone |
| **Typography** | Inter for English; Noto Sans Kannada / Noto Sans Devanagari for the other languages. Body 18 px, generous line height (about 1.6), headings clearly larger |
| **Spacing and shape** | 8-px spacing scale, rounded cards, subtle borders instead of heavy shadows |
| **Buttons** | Minimum 44 px tall; one primary button per screen area; text labels, not icon-only |
| **Motion** | None, apart from simple colour changes on hover/focus. Respect "reduce motion" |
| **Focus** | Clear, high-contrast focus ring on every interactive element |
| **Components (UI kit v1)** | Button, TextInput, Select, Checkbox/Radio, Card, Badge, Alert, ProgressBar, Tabs, Modal (minimal), Breadcrumbs, Header, Footer, LanguageSwitcher, PageContainer, EmptyState |

Colour values are defined **once** (Tailwind theme) and reused everywhere. All contrast ratios are verified with a checker in Phase 2 before being finalised.

**Navigation (kept short for senior citizens)**

| Area | Items |
|---|---|
| Public header | Home · Learn · Resources · About · Language · Log in / Register |
| Learner header | Dashboard · Learn · Scenarios · Quizzes · Progress · Resources · (profile menu with Achievements, Profile, Log out) |
| Admin | Left sidebar: Overview · Categories · Lessons · Scenarios · Quizzes · Resources · Badges · Users |
| Mobile | A button labelled **"Menu"** (icon plus word) opening a full-width list of the same items |

---

## 6. Application Page Structure

All pages sit under a language prefix, `/[locale]/…` (`en`, `kn`, `hi`). Routes below omit the prefix.

### 6.1 Public pages (no login)

| Route | Page | Module |
|---|---|:--:|
| `/` | Landing page | 1 |
| `/about` | About and disclaimer | 1 |
| `/privacy` | Privacy information | 1 |
| `/learn` | Learning Centre — all categories | 4 |
| `/learn/[category]` | Category — list of lessons | 4 |
| `/learn/[category]/[lesson]` | Lesson | 4 |
| `/resources` | Resource Directory (+ "Where to report fraud") | 9 |
| `/login` | Log in | 2 |
| `/register` | Register | 2 |
| `/forgot-password` | Request password reset | 2 |
| `/reset-password` | Set new password | 2 |
| *(not under locale)* `/auth/callback` | Handles email-link redirects (no visible page) | 2 |
| `not-found`, `error` | Friendly 404 and error pages | — |

### 6.2 Learner pages (login required)

| Route | Page | Module |
|---|---|:--:|
| `/dashboard` | Learning dashboard | 3 |
| `/scenarios` | Scenario list | 5 |
| `/scenarios/[slug]` | Scenario player and summary | 5 |
| `/quizzes` | Quiz list | 6 |
| `/quizzes/[slug]` | Quiz player | 6 |
| `/quizzes/[slug]/result/[attemptId]` | Quiz result and answer review | 6 |
| `/progress` | Progress, quiz history, score chart | 7 |
| `/achievements` | Badges earned and locked | 7 |
| `/profile` | Edit name, language, age group; change password | 2 |

### 6.3 Admin pages (admin role required)

| Route | Page | Module |
|---|---|:--:|
| `/admin` | Overview and analytics | 10 |
| `/admin/categories` (+ `/new`, `/[id]`) | Manage categories | 10 |
| `/admin/lessons` (+ `/new`, `/[id]`) | Manage lessons | 10 |
| `/admin/scenarios` (+ `/new`, `/[id]`) | Manage scenarios (steps and choices) | 10 |
| `/admin/quizzes` (+ `/new`, `/[id]`) | Manage quizzes (questions and options) | 10 |
| `/admin/resources` (+ `/new`, `/[id]`) | Manage resources | 10 |
| `/admin/badges` | Edit badges | 10 |
| `/admin/users` | Read-only user list | 10 |

**About 35 distinct screens.** The admin "New / Edit" forms for lessons, scenarios, quizzes and resources are the biggest single pieces of work.

### 6.4 Module → pages → tables (traceability)

| Module | Main pages | Main tables (see DATABASE_DESIGN.md) |
|---|---|---|
| 1 Landing | `/`, `/about`, `/privacy` | `categories` |
| 2 Auth | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile` | `auth.users` (Supabase), `profiles` |
| 3 Dashboard | `/dashboard` | `lesson_progress`, `scenario_attempts`, `quiz_attempts`, `user_badges` |
| 4 Learning Centre | `/learn/...` | `categories`, `lessons`, `lesson_progress` |
| 5 Scenarios | `/scenarios/...` | `scenarios`, `scenario_steps`, `scenario_choices`, `scenario_attempts` |
| 6 Quizzes | `/quizzes/...` | `quizzes`, `quiz_questions`, `quiz_options`, `quiz_attempts`, `quiz_attempt_answers` |
| 7 Progress | `/progress`, `/achievements` | `badges`, `user_badges` + progress tables |
| 8 Language | every page | `preferred_language` in `profiles`; JSONB text columns everywhere |
| 9 Resources | `/resources` | `resources` |
| 10 Admin | `/admin/...` | all content tables + `profiles` |

---

## 7. Recommended Folder Structure

Using the `src/` directory. Names in `[brackets]` and `(parentheses)` are Next.js conventions: `[locale]` is a variable URL part; `(learner)` is a **route group** — a folder that organises files and shares a layout without appearing in the URL.

```
CyberShield/
├── PROJECT_PLAN.md  REQUIREMENTS.md  DATABASE_DESIGN.md      ← planning documents (Phase 1)
├── DEVELOPMENT_ROADMAP.md  TEAM_RESPONSIBILITIES.md
├── README.md                    ← how to run the project (written in Phase 2)
├── .env.example                 ← names of required variables (no secrets)
├── .github/workflows/ci.yml     ← lint + type-check + build + tests on every pull request
│
├── messages/                    ← interface text, one file per language
│   ├── en.json
│   ├── kn.json
│   └── hi.json
│
├── supabase/
│   ├── migrations/              ← numbered SQL files: 001_schema.sql, 002_rls.sql, ...
│   └── seed.sql                 ← sample content for development
│
├── public/                      ← logo, favicon, static images
│
├── scripts/
│   └── check-messages.ts        ← verifies en/kn/hi have the same keys
│
└── src/
    ├── middleware.ts            ← language routing + session refresh + route guard
    │                              (file name may differ in newer Next.js versions)
    │
    ├── app/
    │   ├── globals.css          ← Tailwind and theme colours/fonts
    │   ├── auth/callback/route.ts        ← email-link handler
    │   └── [locale]/
    │       ├── layout.tsx       ← <html lang>, fonts, header, footer
    │       ├── page.tsx         ← Landing page
    │       ├── not-found.tsx    error.tsx
    │       ├── (public)/
    │       │   ├── about/  privacy/  resources/
    │       │   └── learn/
    │       │       ├── page.tsx                      ← categories
    │       │       └── [category]/
    │       │           ├── page.tsx                  ← lessons in category
    │       │           └── [lesson]/page.tsx         ← lesson
    │       ├── (auth)/
    │       │   └── login/  register/  forgot-password/  reset-password/
    │       ├── (learner)/
    │       │   ├── layout.tsx   ← requires login
    │       │   ├── dashboard/  progress/  achievements/  profile/
    │       │   ├── scenarios/   (page.tsx, [slug]/page.tsx)
    │       │   └── quizzes/     (page.tsx, [slug]/page.tsx, [slug]/result/[attemptId]/page.tsx)
    │       └── (admin)/
    │           └── admin/
    │               ├── layout.tsx   ← requires admin role, sidebar
    │               ├── page.tsx     ← overview + analytics
    │               ├── categories/  lessons/  scenarios/  quizzes/  resources/  badges/  users/
    │
    ├── components/
    │   ├── ui/            ← Button, Input, Card, Badge, Alert, ProgressBar, Tabs ...
    │   ├── layout/        ← Header, Footer, AdminSidebar, LanguageSwitcher
    │   ├── learning/      ← CategoryCard, LessonContent, MarkCompleteButton
    │   ├── scenario/      ← ScenarioPlayer, ChannelMockup (SMS/email/call), FeedbackPanel
    │   ├── quiz/          ← QuizPlayer, QuestionCard, ResultReview
    │   ├── progress/      ← StatCard, CategoryProgress, BadgeCard
    │   ├── charts/        ← Recharts wrappers (loaded only where needed)
    │   └── admin/         ← TranslatableField (EN/KN/HI), StatusSelect, content forms
    │
    ├── lib/
    │   ├── supabase/      ← client.ts (browser), server.ts (server), middleware helper
    │   ├── i18n/          ← routing config, localized() helper with English fallback
    │   ├── queries/       ← functions that READ data (getLessons, getProgress, ...)
    │   ├── actions/       ← Server Actions that WRITE data (submitQuiz, markLessonComplete, ...)
    │   ├── scoring/       ← pure functions: scoreQuiz(), scoreScenario(), badge rules (unit-tested)
    │   ├── validation/    ← zod schemas shared by forms and actions
    │   └── utils.ts
    │
    ├── types/
    │   ├── database.ts    ← generated from Supabase (do not edit by hand)
    │   └── index.ts       ← our own shared types (Locale, TranslatedText, ...)
    │
    └── tests/             ← unit tests for lib/scoring, lib/i18n
```

**Why this layout:** a student can answer "where is the code for X?" in seconds. Pages stay thin; reading data is in `queries/`, writing data in `actions/`, and pure logic (scoring, badges) is separate so it can be tested without a database.

---

## 8. Content Plan (what the platform will teach)

Categories are *proposed* and must be confirmed by faculty. They reflect common fraud patterns in India.

| # | Proposed category | Example lesson topics |
|---|---|---|
| 1 | **UPI and Online Payment Fraud** | Fake "collect request", wrong-number refund trick, QR-code scams |
| 2 | **Phishing: SMS, Email and Fake Links** | Spotting fake bank/KYC messages, fake delivery messages |
| 3 | **OTP, Phone Calls and Fake Authorities** | Never share an OTP, fake customer-care calls, "digital arrest" threats |
| 4 | **Social Media, Job and Lottery Scams** | Fake job offers, lottery/prize messages, impersonation of friends |
| 5 | **Online Shopping and Fake Websites** | Too-good-to-be-true offers, fake sellers, advance-payment traps |
| 6 | **Passwords, Privacy and Safe Habits** | Strong passwords, two-step verification, safe public Wi-Fi, app permissions |

**Minimum content for the final demo:** 6 categories, ≥ 12 lessons, ≥ 6 scenarios, ≥ 6 quizzes with ≥ 8 questions each, ≥ 8 resources.

**Example scenario outline ("The urgent bank SMS")** — all names fictional:

| Step | Situation shown (SMS mock-up) | Choices (★ = safe) |
|---|---|---|
| 1 | "Example Bank: Your account will be blocked today. Update KYC now: *[example-link]*" | Tap the link · ★ Ignore the SMS and open the bank's official app myself · Reply "STOP" |
| 2 | A caller says he is from the bank and asks for the OTP "to cancel the blocking" | Give the OTP · ★ Hang up and never share the OTP · Ask him to send an email |
| 3 | You are worried and want to be sure | ★ Call the number printed on my bank card / official website · Call back the number that called me · Do nothing |

Each choice has a short explanation shown straight after it is selected.

---

## 9. Measurable Engineering Outcomes (for college evaluation)

| ID | Area | Target (what we promise) | Evidence we will show |
|---|---|---|---|
| EO-1 | **Functional completeness** | 100 % of **Must** and ≥ 80 % of **Should** requirements implemented | Requirement checklist with pass/fail per ID |
| EO-2 | **Content volume** | ≥ 6 categories, ≥ 12 lessons, ≥ 6 scenarios, ≥ 6 quizzes (≥ 48 questions), ≥ 8 resources, all faculty-reviewed | Database counts; reviewer fields |
| EO-3 | **Multilingual coverage** | 100 % of interface text in EN / KN / HI; ≥ 80 % of published content in all three | Key-parity script; database query |
| EO-4 | **Database quality** | 16 normalised tables with foreign keys; RLS enabled on 100 %; ≥ 3 negative security tests pass | ER diagram, migration files, test log |
| EO-5 | **Accessibility** | Lighthouse Accessibility ≥ 90 on 5 key pages × 3 languages | Saved Lighthouse reports |
| EO-6 | **Performance** | Lighthouse Performance ≥ 80 (mobile) on Landing and Lesson pages | Saved Lighthouse reports |
| EO-7 | **Responsiveness** | Works at 360 / 768 / 1024 / 1440 px on 4 browsers | Compatibility test table with screenshots |
| EO-8 | **Usability** | ≥ 5 test users (≥ 2 seniors); ≥ 80 % task success without help | Usability test sheet and summary |
| EO-9 | **Testing** | ≥ 25 documented manual test cases; ≥ 10 automated unit tests, all passing | Test sheet; test run output |
| EO-10 | **Code quality** | TypeScript strict, 0 ESLint errors, CI green on `main` | GitHub Actions history |
| EO-11 | **Team engineering practice** | 100 % of changes via reviewed pull requests; each member has ≥ 15 merged PRs *(adjust to the schedule)* | GitHub insights |
| EO-12 | **Security hygiene** | 0 secrets in repository; service-role key unused; learner cannot reach admin features | Repository scan; negative tests |
| EO-13 | **Deployment** | Live Vercel site from `main`; preview link per pull request | Public URL; Vercel dashboard |
| EO-14 | **Documentation** | README (30-minute setup), ER diagram, user guide, test report, final report | Files in repo |

---

## 10. Project Limitations

Being honest about these is part of good engineering; they also belong in the final report.

### 10.1 Scope limitations

1. **Education only.** It cannot check whether a message or link is fraudulent, and it does not file complaints. It only points to official channels.
2. **Static knowledge.** Fraud tactics change quickly. Content is a faculty-approved snapshot; every item shows its review date and must be refreshed.
3. **India-focused.** Helplines, laws and examples apply to India.
4. **Effectiveness is not proven.** We measure completion and quiz scores, not whether people behave more safely afterwards. (A short before/after quiz could be added later.)
5. **Not a replacement for in-person training** for people with very low digital literacy.

### 10.2 Content and language limitations

6. **Translation quality** depends on the fluency of teammates or volunteers; machine translation is not acceptable for published content without human review.
7. **Content depends on faculty review time.** Late approvals are the largest schedule risk.
8. Learners with **no smartphone or internet** are not reached.

### 10.3 Technical limitations

9. **Quiz and badge integrity.** Because scores are saved using the learner's own login, a technically skilled person could forge their own score or badge by calling the database directly. For a non-graded learning tool this is acceptable. A hardening option for later is to move scoring into a database function.
10. **Answers are in the database** in a table that learners can technically read. The quiz page does not fetch them early, but this is not exam-grade secrecy.
11. **Free-tier constraints** (verify current limits at the start of Phase 2): Supabase free projects may be **paused after a period of inactivity**; the built-in email sender is rate-limited and intended for testing, so verification emails may be slow or capped during demos. Mitigations: wake the project before reviews; use a custom email provider or temporarily disable email confirmation for demos.
12. **Not load-tested.** Designed for hundreds of users, not thousands. No uptime guarantee.
13. **Basic search** (keyword matching, not full-text or cross-script search).
14. **Basic admin tool:** no version history, no audit log, no protection against two admins editing the same item at once, and role changes are done in the database.
15. **Analytics are limited:** scenario attempts store only the score, not each individual choice.
16. **Accessibility:** we target WCAG 2.1 AA with automated and manual checks, but without a formal audit or extensive screen-reader testing with disabled users.
17. **Legal and privacy:** the platform stores personal data (name, email) and may be used by minors. It has not been reviewed by a legal expert; the team will check with faculty whether a consent step is required.

---

## 11. Open Questions for Review

Please answer these before Phase 2 starts.

| # | Question | Our proposal |
|---|---|---|
| Q1 | Should guests be able to play scenarios and quizzes (without saving), or must they log in? | Login required for scenarios and quizzes; lessons and resources stay public |
| Q2 | Who gives faculty approval, in what format, and how fast? | One named faculty reviewer; content sent as a document per category |
| Q3 | Who verifies Kannada and Hindi translations? | A named fluent teammate/volunteer + faculty spot check |
| Q4 | Are the six proposed categories acceptable, and are there faculty-provided source materials? | Yes, adjust after faculty feedback |
| Q5 | Do we need parental/guardian consent or an age limit for under-18 users? | Check with faculty; collect minimal data meanwhile |
| Q6 | What are the review dates (mid-semester demo, final submission)? | Used to fix the roadmap calendar (DEVELOPMENT_ROADMAP.md assumes 12 weeks) |
| Q7 | Is email verification required for the demo? | Required in production; may be switched off for live demos if email is slow |
| Q8 | Are the proposed extra libraries (§3.3) acceptable? | Yes — five small additions |

---

## 12. Glossary (for beginners)

| Term | Meaning |
|---|---|
| **App Router** | Next.js way of building pages: folders inside `app/` become page addresses. |
| **Server Component** | A page part that runs on the server, can read the database directly and sends finished HTML to the browser. |
| **Client Component** | A page part that runs in the browser; needed for clicks, forms and animations/charts. |
| **Server Action** | A function that runs on the server but can be called from a form or button. We use it to save data. |
| **Middleware** | Code that runs before a page loads. We use it to detect language and check login. |
| **Route group `(name)`** | A folder in `app/` used only for organising and sharing layouts; not part of the URL. |
| **Supabase Auth** | The login system: registers users, verifies emails, resets passwords, keeps sessions. |
| **RLS (Row Level Security)** | Database rules that decide, per row, who can read or change it. |
| **JSONB** | A PostgreSQL column type that stores structured data like `{"en": "Hello", "kn": "ನಮಸ್ಕಾರ"}`. |
| **Migration** | A SQL file that changes the database structure; kept in the repository so everyone has the same database. |
| **Slug** | The readable part of a web address (`fake-collect-request`). |
| **Foreign key** | A column that points to a row in another table (e.g. `lessons.category_id`). |
| **MoSCoW** | Must / Should / Could priority labels. |
| **CI** | Continuous Integration: automatic checks that run on every pull request. |
| **WCAG** | Web Content Accessibility Guidelines — the international accessibility standard. |
