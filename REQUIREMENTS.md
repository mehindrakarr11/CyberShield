# CyberShield — Requirements Specification

| | |
|---|---|
| **Project** | CyberShield — Cyber Safety and Digital Fraud Awareness Platform |
| **Document** | Requirements (user roles, functional, non-functional) |
| **Version** | 1.0 — Phase 1 draft, for review |
| **Date** | 2026-12-19 |
| **Related** | [PROJECT_PLAN.md](PROJECT_PLAN.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md) · [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) · [TEAM_RESPONSIBILITIES.md](TEAM_RESPONSIBILITIES.md) |

---

## 1. Purpose and Scope

### 1.1 Purpose

CyberShield is an **interactive educational web application**. It teaches students, senior citizens and the general public how digital fraud works and how to respond to it, using structured lessons, interactive scenarios and quizzes, in **English, Kannada and Hindi**.

This document lists *what* the system must do. *How* it is built is in [PROJECT_PLAN.md](PROJECT_PLAN.md).

### 1.2 In scope

The ten modules given in the project brief:

1. Landing Page
2. User Registration and Login
3. User Learning Dashboard
4. Digital Fraud Awareness Learning Centre
5. Interactive Educational Scenarios
6. Quiz and Assessment System
7. Learning Progress and Achievements
8. English, Kannada and Hindi Language Support
9. Educational Resource Directory
10. Admin Content Management Dashboard

### 1.3 Out of scope (explicitly)

CyberShield is an **awareness platform, not a security tool**. The following will **not** be built:

| Not built | Why |
|---|---|
| URL / link scanning, file scanning, phishing detection | Brief forbids it; this is education, not a scanner |
| Automated threat or fraud detection, risk scoring of messages | Same reason |
| Any penetration-testing or security-testing feature | Same reason |
| In-app fraud *reporting* (filing complaints) | We only **point users to official helplines and portals** (Module 9) |
| Community forum, comments, chat | User-generated content needs moderation; too much for a mini-project |
| AI chatbot | Adds risk of wrong advice; content must be faculty-approved |
| Payments, subscriptions | Not relevant |
| Native mobile app, offline mode | Responsive website is enough |
| Countdown timers on quizzes | Causes stress, especially for senior citizens |

### 1.4 Priority key (MoSCoW)

| Priority | Meaning |
|---|---|
| **Must** | Needed for the project to count as complete. All Musts are required for the final demo. |
| **Should** | Planned and valuable. Dropped only if we run short of time. |
| **Could** | Nice to have. Only if everything else is finished. |

---

## 2. Target Users

| Persona | Who they are | What they need | Design consequence |
|---|---|---|---|
| **Student** (e.g. 19 years old) | Comfortable with phones and apps; targeted by job scams, fake scholarships, UPI and social-media fraud | Short, practical lessons; realistic examples; quick quizzes | Mobile-first layout; scenarios that look like real SMS / WhatsApp messages |
| **Senior citizen** (e.g. 68 years old) | Uses phone for calls, WhatsApp and UPI; targeted by fake bank calls, OTP fraud, "digital arrest" and lottery scams | Large text, very simple navigation, no jargon, regional language, no time pressure | 18 px+ body text, big buttons, ≤ 6 menu items, labelled icons, no timers, Kannada/Hindi |
| **General public** (e.g. 38-year-old working adult) | Shops online, pays by UPI, uses email | Know the warning signs; know where to report | Clear "Warning signs" and "What to do" in every lesson; resource directory |
| **Admin** (team member or faculty-nominated person) | Maintains content | Add / edit content in three languages without touching code or SQL | Simple forms, draft → review → publish workflow |

> Faculty reviewers are **not** a system role. Faculty review content outside the app (documents, meetings) and the admin records the reviewer's name and date on the content (see FR-ADM-07).

---

## 3. User Roles and Permissions

There are **three roles**. Keeping it to three keeps the database and security rules simple.

| Role | How a person gets it | Summary |
|---|---|---|
| **Visitor** | Anyone who opens the site without logging in | Can read public learning content and resources |
| **Learner** | Registers an account (default role for every new account) | Can also take scenarios and quizzes and have progress saved |
| **Admin** | A learner whose role is changed to `admin` directly in the database by the team | Can also manage all content and see analytics |

### 3.1 Permission matrix

✓ = allowed, – = not allowed

| Action | Visitor | Learner | Admin |
|---|:--:|:--:|:--:|
| View landing page, About, Privacy pages | ✓ | ✓ | ✓ |
| Switch language (English / Kannada / Hindi) | ✓ | ✓ | ✓ |
| Read published lessons and categories | ✓ | ✓ | ✓ |
| View Resource Directory | ✓ | ✓ | ✓ |
| Register / log in | ✓ | – | – |
| Mark a lesson complete | – | ✓ | ✓ |
| Play scenarios | – | ✓ | ✓ |
| Take quizzes | – | ✓ | ✓ |
| View own dashboard, progress, badges | – | ✓ | ✓ |
| Edit own profile (name, language, age group) | – | ✓ | ✓ |
| Change own role | – | – | – (done in database only) |
| Create / edit / publish / archive content | – | – | ✓ |
| View user list (no passwords, no emails) and analytics | – | – | ✓ |

**Why scenarios and quizzes need login:** the platform saves scores and badges. Letting guests play without saving would add a second, "anonymous" mode that complicates the code. Lessons and resources stay public so the awareness message reaches as many people as possible. *(This is a team decision to confirm — see open questions in PROJECT_PLAN.md.)*

**Admin can use learner features.** An admin account can open learner pages (useful for previewing content). Their progress is saved like anyone else's.

---

## 4. Functional Requirements

ID format: `FR-<MODULE>-<number>`. Each requirement is a single testable statement.

### 4.1 Module 1 — Landing Page (`FR-LAND`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-LAND-01 | The landing page shall explain in plain words what CyberShield is and who it is for. | Must |
| FR-LAND-02 | It shall show clear primary actions: **Start Learning** (goes to Learning Centre) and **Register / Log in**. | Must |
| FR-LAND-03 | It shall show the list of fraud categories covered, each linking to the Learning Centre. | Must |
| FR-LAND-04 | It shall explain the learning path in three steps: *Learn → Practise (scenarios) → Test (quiz)*. | Must |
| FR-LAND-05 | It shall display a visible statement that the platform is educational and does not scan links or detect fraud, and shall link to the Resource Directory for reporting. | Must |
| FR-LAND-06 | It shall include a language switcher visible without scrolling. | Must |
| FR-LAND-07 | It shall include a footer with links to About, Privacy and Resources. | Should |
| FR-LAND-08 | Any statistic shown shall come from a faculty-approved, cited source; otherwise no statistics are shown. | Must |

### 4.2 Module 2 — User Registration and Login (`FR-AUTH`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-AUTH-01 | A visitor shall register with full name, email, password, preferred language and age group (student / adult / senior citizen). | Must |
| FR-AUTH-02 | A registered user shall log in with email and password and log out. | Must |
| FR-AUTH-03 | The system shall send an email verification link on registration (can be switched off during development and demo if email delivery is slow). | Must |
| FR-AUTH-04 | A user shall be able to request a password reset by email and set a new password. | Must |
| FR-AUTH-05 | Every new account shall automatically get the `learner` role. | Must |
| FR-AUTH-06 | Learner-only pages shall redirect a visitor to the login page and bring them back after login. | Must |
| FR-AUTH-07 | Admin pages shall be accessible only to users with the `admin` role; others see an "access not allowed" page. | Must |
| FR-AUTH-08 | Form errors shall be shown next to the field in plain language (e.g. "Please enter a valid email address"). | Must |
| FR-AUTH-09 | A logged-in user shall see their saved preferred language automatically. | Should |
| FR-AUTH-10 | A learner shall edit their name, preferred language and age group, and change their password, on a Profile page. | Should |
| FR-AUTH-11 | A learner shall be able to delete their account and all related data. | Could |
| FR-AUTH-12 | Sign-in with Google. | Could |
| FR-AUTH-13 | The platform shall **never** ask for bank details, card numbers, OTPs or government ID numbers. | Must |

### 4.3 Module 3 — User Learning Dashboard (`FR-DASH`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-DASH-01 | The dashboard shall greet the learner by name and show overall progress as a percentage of published lessons completed. | Must |
| FR-DASH-02 | It shall show summary cards: lessons completed, scenarios completed, quizzes passed, badges earned. | Must |
| FR-DASH-03 | It shall show a **Continue learning** card linking to the next unfinished lesson. | Must |
| FR-DASH-04 | It shall show progress per fraud category (progress bars or a Recharts bar chart). | Should |
| FR-DASH-05 | It shall show recent activity (last 5 lessons, scenarios or quizzes). | Should |
| FR-DASH-06 | It shall show the most recently earned badge. | Could |

### 4.4 Module 4 — Digital Fraud Awareness Learning Centre (`FR-LEARN`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-LEARN-01 | The Learning Centre shall list all published categories with icon, name, short description and number of lessons. | Must |
| FR-LEARN-02 | A category page shall list its published lessons in order, with difficulty and estimated reading time. | Must |
| FR-LEARN-03 | A lesson page shall show structured content: *What it is → How it works → Warning signs → What to do → Where to report → Key takeaways*. | Must |
| FR-LEARN-04 | A logged-in learner shall be able to mark a lesson as complete; a visitor shall see a gentle prompt to log in to save progress. | Must |
| FR-LEARN-05 | Only content with status `published` shall be visible to visitors and learners. | Must |
| FR-LEARN-06 | A lesson page shall have **Previous / Next lesson** navigation. | Must |
| FR-LEARN-07 | A lesson page shall show who reviewed it and when (e.g. "Reviewed by faculty on 12 Jan 2027"). | Should |
| FR-LEARN-08 | At the end of a lesson, links to the related scenario and quiz shall be shown (if they exist). | Should |
| FR-LEARN-09 | Users shall be able to search lessons by keyword. | Should |
| FR-LEARN-10 | Users shall be able to filter lessons by audience (students / seniors / general) and difficulty. | Should |
| FR-LEARN-11 | A lesson page shall have a print-friendly view. | Could |

### 4.5 Module 5 — Interactive Educational Scenarios (`FR-SCEN`)

A scenario is a short story made of **steps**. In each step the learner sees a situation (for example a suspicious SMS) and picks one of 2–4 responses.

| ID | Requirement | Priority |
|---|---|:--:|
| FR-SCEN-01 | The system shall list published scenarios grouped by category. | Must |
| FR-SCEN-02 | The scenario player shall show one step at a time: the situation, then 2–4 choices. | Must |
| FR-SCEN-03 | After choosing, the learner shall immediately see feedback explaining *why* the choice was safe or unsafe, then continue to the next step. | Must |
| FR-SCEN-04 | At the end, a summary shall show how many safe decisions were made (e.g. "3 of 4"), the key lessons, and a link to the related lesson. | Must |
| FR-SCEN-05 | A completed scenario attempt shall be saved for the logged-in learner. | Must |
| FR-SCEN-06 | A learner shall be able to replay a scenario any number of times. | Should |
| FR-SCEN-07 | Situations shall be shown as simple mock-ups of the channel (SMS, WhatsApp, email, phone call, website) using plain HTML/CSS, clearly labelled **"Example only — not real"**. | Should |
| FR-SCEN-08 | Scenarios shall contain **no working links, no real phone numbers and no real brand names** (use fictional names such as "Example Bank"). | Must |
| FR-SCEN-09 | The player shall have a "Back to scenarios" option at every step and shall not use timers. | Must |

### 4.6 Module 6 — Quiz and Assessment System (`FR-QUIZ`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-QUIZ-01 | The system shall list published quizzes by category. | Must |
| FR-QUIZ-02 | A quiz shall consist of multiple-choice questions with exactly one correct option (true/false is a two-option question). | Must |
| FR-QUIZ-03 | The quiz player shall show one question at a time with a progress indicator ("Question 3 of 8") and allow going back to change an answer before submitting. | Must |
| FR-QUIZ-04 | On submit, the answers shall be **scored on the server**, and a result page shall show the score, percentage and pass/fail (default pass mark 60 %). | Must |
| FR-QUIZ-05 | The result page shall show every question with the learner's answer, the correct answer and a short explanation. | Must |
| FR-QUIZ-06 | Every attempt and its answers shall be saved. A learner may retake any quiz any number of times. | Must |
| FR-QUIZ-07 | The learner's best and latest scores shall be available on the Progress page. | Must |
| FR-QUIZ-08 | The order of questions and options may be shuffled on each attempt. | Could |
| FR-QUIZ-09 | There shall be **no countdown timer**. | Must |

### 4.7 Module 7 — Learning Progress and Achievements (`FR-PROG`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-PROG-01 | The Progress page shall show overall and per-category completion of lessons, scenarios and quizzes. | Must |
| FR-PROG-02 | It shall show a history table of quiz attempts (quiz, date, score, pass/fail). | Must |
| FR-PROG-03 | It shall show a chart of quiz scores over time (Recharts). | Should |
| FR-PROG-04 | The Achievements page shall show all badges, with earned badges highlighted and locked badges showing how to earn them. | Must |
| FR-PROG-05 | Badges shall be awarded automatically when the rule is met, for example: *First Lesson*, *Category Complete*, *Scenario Starter*, *Quiz Pass*, *Perfect Score*. | Must |
| FR-PROG-06 | A short confirmation message shall appear when a new badge is earned. | Should |
| FR-PROG-07 | Badges shall never be the only way progress is shown (progress must also be readable as text/percentage). | Must |

### 4.8 Module 8 — English, Kannada and Hindi Language Support (`FR-LANG`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-LANG-01 | A language switcher (English / ಕನ್ನಡ / हिन्दी) shall be available in the header of every page. | Must |
| FR-LANG-02 | All interface text (menus, buttons, labels, messages, errors) shall be available in all three languages. | Must |
| FR-LANG-03 | All learning content (categories, lessons, scenarios, quizzes, badges, resources) shall be stored with one text per language. | Must |
| FR-LANG-04 | If a translation is missing, the **English text shall be shown** with a small notice ("This page is not yet available in Kannada"). | Must |
| FR-LANG-05 | The chosen language shall be part of the page address (e.g. `/kn/learn`) so links can be shared, and shall be remembered for the next visit. | Must |
| FR-LANG-06 | Kannada and Devanagari (Hindi) text shall display correctly on all supported browsers and devices. | Must |
| FR-LANG-07 | Admin forms shall show English, Kannada and Hindi fields together, with an indicator of which translations are complete. | Should |
| FR-LANG-08 | Dates and numbers shall be formatted for the selected language. | Could |

### 4.9 Module 9 — Educational Resource Directory (`FR-RES`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-RES-01 | The directory shall list resources with name, type (helpline, official portal, guide, organisation), description, phone number and/or website. | Must |
| FR-RES-02 | A prominent **"Where to report fraud"** section at the top shall show the key official helplines and portals. | Must |
| FR-RES-03 | Users shall filter by type and search by name. | Should |
| FR-RES-04 | External links shall open in a new tab with a visible note that they leave CyberShield. | Must |
| FR-RES-05 | On mobile, phone numbers shall be tap-to-call. | Should |
| FR-RES-06 | Each resource shall show a **"last verified"** date. | Must |
| FR-RES-07 | Only resources verified by faculty (reviewer name + date recorded) shall be published. | Must |

### 4.10 Module 10 — Admin Content Management Dashboard (`FR-ADM`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-ADM-01 | The admin area shall be available only to admins (see FR-AUTH-07). | Must |
| FR-ADM-02 | Admins shall create, edit and archive **categories**. | Must |
| FR-ADM-03 | Admins shall create, edit and archive **lessons** with fields in three languages and a Markdown body. | Must |
| FR-ADM-04 | Admins shall create, edit and archive **scenarios**, including their steps and choices (feedback, safe / unsafe). | Must |
| FR-ADM-05 | Admins shall create, edit and archive **quizzes**, including questions, options, the correct option and an explanation. | Must |
| FR-ADM-06 | Admins shall create, edit and archive **resources**. | Must |
| FR-ADM-07 | Content shall follow the status flow **Draft → Pending review → Published → Archived**. The system shall refuse to publish unless the *faculty reviewer name* and *review date* are filled in. | Must |
| FR-ADM-08 | Content with learner data attached (progress, attempts) shall be **archived**, not permanently deleted. | Must |
| FR-ADM-09 | Forms shall validate input (required fields, length limits, at least one correct option per question, at least one safe choice per scenario step) before saving. | Must |
| FR-ADM-10 | Admins shall preview a draft exactly as a learner would see it. | Should |
| FR-ADM-11 | Admins shall edit badge names, descriptions and thresholds. | Should |
| FR-ADM-12 | Admins shall see a read-only user list (name, language, age group, join date, counts of completed items — **no emails or passwords**). | Should |
| FR-ADM-13 | An analytics page (Recharts) shall show: total learners, new sign-ups over time, lessons completed per category, average quiz score per quiz, and the five most-missed quiz questions. | Should |
| FR-ADM-14 | Admins shall export/import content as JSON or CSV to help translation work. | Could |
| FR-ADM-15 | A role-management screen to promote a learner to admin. (Until then, done directly in the database.) | Could |

### 4.11 Cross-cutting pages (`FR-GEN`)

| ID | Requirement | Priority |
|---|---|:--:|
| FR-GEN-01 | An **About** page shall explain the project, the educational purpose, the "not a scanner" disclaimer and the team/college. | Must |
| FR-GEN-02 | A **Privacy** page shall list what data is collected and why. | Must |
| FR-GEN-03 | Friendly **404** and **error** pages shall be shown instead of technical errors. | Must |
| FR-GEN-04 | Loading states shall be shown while data loads. | Should |

---

## 5. Non-Functional Requirements

ID format: `NFR-<AREA>-<number>`. The "How we measure it" column is what we will show the evaluators.

### 5.1 Usability and senior-friendliness

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-USE-01 | Body text is at least **18 px**; buttons and links have a tap area of at least **44 × 44 px**. | Check in browser dev tools; checklist item |
| NFR-USE-02 | Plain language: short sentences, no technical jargon without an explanation. Target reading level about Class 8. | Content review checklist signed by a teammate |
| NFR-USE-03 | At most **6 top-level menu items**; every lesson reachable within **3 clicks** from the home page; the same navigation on every page. | Manual click-count test |
| NFR-USE-04 | Icons are always paired with a text label. | Design review |
| NFR-USE-05 | Usability test with **at least 5 people, including at least 2 senior citizens**: at least **80 %** complete these tasks without help — register, find a lesson, finish a quiz, change language. | Written test sheet + results table |
| NFR-USE-06 | No timers, no flashing content, no surprise pop-ups. | Review |

### 5.2 Accessibility

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-ACC-01 | Target **WCAG 2.1 Level AA** on all pages: text contrast of at least 4.5 : 1, visible keyboard focus, every form field has a label, images have alt text, meaning never conveyed by colour alone, correct heading order, a "Skip to content" link. | Lighthouse + axe checker + keyboard-only walkthrough |
| NFR-ACC-02 | **Lighthouse Accessibility score ≥ 90** on: Home, Lesson, Quiz, Dashboard, Resources (in all three languages). | Lighthouse reports saved in the repo |
| NFR-ACC-03 | The whole site can be used with the keyboard only. | Manual test |
| NFR-ACC-04 | Respect the user's "reduce motion" setting; avoid unnecessary animation. | Review |
| NFR-ACC-05 | Optional text-size control (A− / A / A+). *(Should)* | Manual test |

### 5.3 Responsiveness and compatibility

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-RESP-01 | Layouts work from **360 px** (small phones) to **1440 px** and above, with no sideways scrolling. | Browser responsive mode on 360, 768, 1024, 1440 px |
| NFR-RESP-02 | Works in the latest two versions of Chrome, Edge, Firefox and Safari, and on Android Chrome and iOS Safari. | Compatibility test table |

### 5.4 Performance

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-PERF-01 | Lighthouse **Performance ≥ 80 on mobile** for the Landing and Lesson pages on the deployed Vercel site. | Lighthouse report |
| NFR-PERF-02 | Heavy libraries (charts) load only on pages that need them (Dashboard, Progress, Admin analytics). | Bundle check / code review |
| NFR-PERF-03 | Database foreign-key columns used in lookups are indexed. | Review of the migration files |

### 5.5 Security

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-SEC-01 | **Row Level Security (RLS) is enabled on 100 % of tables**, with a written policy for each. | SQL query listing tables without RLS returns 0 rows |
| NFR-SEC-02 | Passwords are handled only by Supabase Auth; our code never stores or logs them. | Code review |
| NFR-SEC-03 | Only the public (anon / publishable) key is used in the app. The privileged *service-role* key is **not used at all** and never appears in the repository. | Repository search finds no secret keys; `.env.local` is git-ignored |
| NFR-SEC-04 | A learner cannot make themselves an admin, and cannot read or change another learner's progress. | Documented negative tests (at least 3) |
| NFR-SEC-05 | All form input is validated on the server as well as in the browser. Markdown from admins is rendered without raw HTML. | Code review + test |
| NFR-SEC-06 | The site is served over HTTPS only; external links use `rel="noopener noreferrer"`. | Deployed-site check |
| NFR-SEC-07 | Admin routes are protected twice: by a route guard (user experience) **and** by database RLS (real protection). | Test: a learner calling the database directly cannot write content |

### 5.6 Privacy

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-PRIV-01 | Collect the **minimum** data: name, email, preferred language, age group. No date of birth, phone, address or ID numbers. | Database design review |
| NFR-PRIV-02 | A Privacy page explains what is collected and why. | Page exists in 3 languages |
| NFR-PRIV-03 | Admin screens never show learners' emails or passwords. | Screen review |
| NFR-PRIV-04 | The project handles learners who may be under 18; the team will confirm with faculty whether a consent step is needed. | Open question closed before Phase 2 |

### 5.7 Reliability and error handling

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-REL-01 | Users never see raw error messages or stack traces; failures show a friendly message and a way forward. | Test: disconnect network / invalid input |
| NFR-REL-02 | Best-effort availability (free hosting tiers, no uptime guarantee). Before every review or demo, the team checks that the Supabase project is active. | Pre-demo checklist |

### 5.8 Maintainability and code quality

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-MAINT-01 | TypeScript **strict mode** on; ESLint and Prettier report **0 errors**. | CI result |
| NFR-MAINT-02 | Database types are generated from the schema, not written by hand. | Types file in repo |
| NFR-MAINT-03 | Every change to `main` goes through a pull request reviewed by at least one other team member; `main` always builds. | GitHub PR history |
| NFR-MAINT-04 | Database changes are saved as numbered SQL files in the repository. | `supabase/migrations/` folder |
| NFR-MAINT-05 | Shared UI (buttons, cards, forms) lives in one components folder; no copy-pasted UI. | Code review |

### 5.9 Localisation

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-I18N-01 | **No hard-coded interface text** in components; all text comes from message files. The three message files have identical keys. | A small script compares keys (run in CI) |
| NFR-I18N-02 | Layouts tolerate text that is up to ~30 % longer (Kannada and Hindi are often longer than English). | Visual test in all three languages |
| NFR-I18N-03 | By the final demo, **≥ 80 %** of published content is available in all three languages; the rest falls back to English with a notice. | Query on the database |
| NFR-I18N-04 | Kannada and Hindi translations are checked by a fluent speaker (teammate, faculty or volunteer) before publishing. | Reviewer name recorded on content |

### 5.10 Content quality and governance

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-CONT-01 | **100 %** of published content has a faculty reviewer name and review date (enforced by a database rule). | Database check constraint + query |
| NFR-CONT-02 | Content never blames victims; tone is supportive ("anyone can be targeted"). | Content checklist |
| NFR-CONT-03 | Examples use fictional names, numbers and links only. Real phone numbers and websites appear **only** in the Resource Directory after verification. | Content checklist |
| NFR-CONT-04 | Every lesson ends with *what to do* and *where to report*. | Content template |

### 5.11 Deployment, testing and documentation

| ID | Requirement | How we measure it |
|---|---|---|
| NFR-DEP-01 | GitHub Actions runs lint, type-check and build on every pull request; Vercel creates a preview link for each pull request; `main` deploys to production. | CI badge / Vercel dashboard |
| NFR-DEP-02 | Secrets are stored in Vercel and local `.env.local` files only; a `.env.example` documents the needed variables. | Repo review |
| NFR-TEST-01 | At least **25 documented manual test cases** (ID, steps, expected result, pass/fail) covering all Must requirements. | Test sheet |
| NFR-TEST-02 | At least **10 automated unit tests** for pure logic: quiz scoring, scenario scoring, badge rules, translation fallback. | Test run output |
| NFR-DOC-01 | A new team member can run the project locally from the README in **under 30 minutes**. | Dry run by a teammate |
| NFR-DOC-02 | Final documentation: README, ER diagram, user guide, test report, final project report. | Files in repo |
| NFR-SCAL-01 | Designed for hundreds of learners on free hosting tiers. Not load-tested for thousands. | Stated in limitations |

---

## 6. Assumptions, Constraints and Dependencies

**Assumptions**

- Faculty will provide or approve the source content for lessons, scenarios, quizzes and resources, and will review it in time (see roadmap risk R1).
- The audience is primarily in India, so helplines, laws and examples are India-specific.
- At least one team member or an available reviewer is fluent in Kannada, and one in Hindi.
- The team can use free tiers of GitHub, Vercel and Supabase.

**Constraints**

- 3 students, one semester, part-time effort alongside other subjects.
- The listed technology stack is fixed (Next.js App Router, TypeScript, Tailwind CSS, Supabase/PostgreSQL, Recharts, Lucide React, GitHub, Vercel). Additional libraries must be few and justified (see PROJECT_PLAN.md §3).
- No scanning, detection or security-testing functionality.

**Dependencies**

- Supabase (authentication, database, email) and Vercel (hosting) must be available.
- Faculty sign-off on content before publishing.

---

## 7. Acceptance: When Is the Project "Complete"?

The project is considered functionally complete when:

1. **All Must** requirements in section 4 pass their test cases.
2. **At least 80 % of Should** requirements are implemented.
3. All **NFR** items marked with a measurement have evidence saved (reports, screenshots, test sheet).
4. The deployed site works end to end in all three languages for at least two complete fraud categories (lessons, scenario, quiz).
