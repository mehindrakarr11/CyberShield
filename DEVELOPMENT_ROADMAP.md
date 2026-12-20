# CyberShield — Development Roadmap

| | |
|---|---|
| **Document** | Phased implementation roadmap |
| **Version** | 1.0 — Phase 1 draft, for review |
| **Date** | 2026-12-19 |
| **Related** | [PROJECT_PLAN.md](PROJECT_PLAN.md) · [REQUIREMENTS.md](REQUIREMENTS.md) · [DATABASE_DESIGN.md](DATABASE_DESIGN.md) · [TEAM_RESPONSIBILITIES.md](TEAM_RESPONSIBILITIES.md) |

> **Calendar assumption.** The semester dates and review dates are not yet known, so this roadmap uses **12 relative weeks**. When the college calendar is confirmed (open question Q6 in PROJECT_PLAN.md), stretch or compress the weeks proportionally. The *order* of phases matters more than the exact week numbers.

---

## 1. Roadmap at a Glance

| Phase | Name | Weeks | Main outcome |
|:--:|---|:--:|---|
| **1** | Planning and design | 1 | These five documents approved |
| **2** | Foundation | 2–3 | Project skeleton live on Vercel; database, login, languages, UI kit working |
| **3** | Learning Centre, Landing and Resources | 4–6 | Learners can read lessons in three languages and find resources |
| **4** | Scenarios and Quizzes | 5–8 | Interactive practice and assessment with saved attempts |
| **5** | Progress, Achievements and Dashboard | 7–8 | Learners see progress and earn badges |
| **6** | Admin Dashboard completion | 6–9 | Admins manage all content with the review workflow and analytics |
| **7** | Content, translation and polish | 9–10 | Real content in three languages; accessibility fixes; **feature freeze at end of Week 10** |
| **8** | Testing, documentation and demo | 11–12 | Test evidence, usability test, final report, rehearsed demo |

Some phases overlap on purpose, because the three students work on different areas in parallel (see TEAM_RESPONSIBILITIES.md).

```
Week:        1    2    3    4    5    6    7    8    9    10   11   12
Phase 1    ████
Phase 2         ████ ████
Phase 3                   ████ ████ ████
Phase 4                        ████ ████ ████ ████
Phase 5                                  ████ ████
Phase 6                             ████ ████ ████ ████
Phase 7                                            ████ ████
Phase 8                                                      ████ ████
                                                        ▲ feature freeze (end of Wk 10)
```

---

## 2. Phase Details

Each phase lists its **goal**, **main tasks**, **deliverables** and **exit criteria** (what must be true to call the phase finished). *Owner letters* refer to Students A, B, C (see TEAM_RESPONSIBILITIES.md).

### Phase 1 — Planning and Design (Week 1) ← *done*

**Goal:** agree what we are building, how, and who does what.

| Task | Owner |
|---|---|
| Analyse requirements; define roles, functional and non-functional requirements | All |
| Design architecture, database, pages, folder structure | All |
| Plan work, roadmap, outcomes, limitations | All |
| Review with faculty; answer open questions (PROJECT_PLAN.md §11) | All |

**Deliverables:** `PROJECT_PLAN.md`, `REQUIREMENTS.md`, `DATABASE_DESIGN.md`, `DEVELOPMENT_ROADMAP.md`, `TEAM_RESPONSIBILITIES.md`.

**Exit criteria**

- [ ] Faculty and team have reviewed the five documents.
- [ ] Open questions Q1–Q8 answered or consciously deferred.
- [ ] Faculty content reviewer named; content categories confirmed.
- [ ] Review/demo dates known; roadmap calendar adjusted.

---

### Phase 2 — Foundation (Weeks 2–3) ← *code built; team set-up steps remain*

> **Status:** the code for every task below that does not need an online account is done (see README.md, "What exists today"). **Still to do by the team:** create the GitHub repository and branch protection, create the two Supabase projects and run the migrations, connect Vercel, verify register → email → log in on the live site, and have each member run the project from the README. The exit criteria below are **not ticked** until that is done. Kannada and Hindi texts need native-speaker review.

**Goal:** a working skeleton that every team member can run, with the shared pieces everyone else will build on.

| Task | Owner |
|---|---|
| Create GitHub repository, branch protection on `main`, pull-request template, issue board | A |
| Create the Next.js project (TypeScript, Tailwind, ESLint, Prettier); connect Vercel; GitHub Actions for lint/type-check/build | A |
| Create Supabase `dev` and `prod` projects; apply migrations `001–004` (tables, constraints, RLS, triggers); seed data | A |
| Auth: register, login, logout, password reset, email callback, profile trigger, route guards (learner/admin) | A |
| Tailwind theme (navy/teal), fonts (Inter + Kannada + Devanagari), base typography | B |
| UI kit v1: Button, Input, Select, Card, Alert, Badge, ProgressBar, Tabs, Header, Footer, PageContainer | B |
| i18n setup: language routing, `messages/*.json`, `localized()` helper, language switcher, key-parity script | B |
| Prepare content templates (lesson, scenario, quiz, resource) and agree them with faculty | C |
| Build scoring logic as pure functions with unit tests: `scoreQuiz`, `scoreScenario` | C |
| Prototype scenario and quiz players with **mock data** (no database yet) | C |
| Write `README.md` (setup steps) and `.env.example` | A |

**Deliverables:** deployed skeleton site; migrations in repo; UI kit; language switching; README.

**Exit criteria**

- [ ] Register → verify → log in → log out works on the Vercel URL.
- [ ] `/en`, `/kn`, `/hi` routes work; nav labels change language.
- [ ] RLS is on for all tables; a learner cannot open `/admin` or edit `role` (3 negative tests recorded).
- [ ] All three students ran the project locally from the README; CI is green.
- [ ] Contrast of the colour palette checked and recorded.

---

### Phase 3 — Learning Centre, Landing and Resources (Weeks 4–6) ← *code built; needs a Supabase project to test with real data*

**Goal:** the public, read-only part of the product works end to end.

| Task | Owner |
|---|---|
| Landing page, About page, Privacy page | B |
| Learning Centre: categories page, category page, lesson page (Markdown rendering, previous/next, reviewed-by line) | B |
| Resource Directory with "Where to report fraud" section | B |
| Lesson search and audience/difficulty filters *(Should)* | B |
| "Mark lesson complete" action and `lesson_progress` saving | A |
| Profile page; learner layout and navigation | A |
| Admin shell: layout, sidebar, guard; read-only user list | A |
| Draft lessons for assigned categories in English (faculty review) | All |

**Deliverables:** public site usable in three languages (with seed/real content).

**Status:** all pages above are built and pass `npm run check` (47 unit tests, 22 database security tests, message-key parity, lint, types, build). Pages were verified in the browser in the "Supabase not configured" state only. The exit criteria below must be ticked by the team after connecting a Supabase dev project (README steps 1–7) and loading `supabase/seed.sql`.

**Exit criteria**

- [ ] A visitor can go Landing → Learn → Category → Lesson in ≤ 3 clicks.
- [ ] A learner can mark a lesson complete and the state persists.
- [ ] Missing translation falls back to English with a notice.
- [ ] Lighthouse accessibility ≥ 90 on Landing and Lesson pages (first measurement).

---

### Phase 4 — Scenarios and Quizzes (Weeks 5–8) ← *code built; needs a Supabase project to test with real data*

**Goal:** learners can practise and be assessed, and results are saved.

| Task | Owner |
|---|---|
| Scenario list and player connected to the database; channel mock-ups (SMS, WhatsApp, email, call, website); summary page | C |
| Save `scenario_attempts` | C |
| Quiz list, quiz player, server-side scoring Server Action, result page with explanations; save attempts and answers | C |
| Admin CRUD for scenarios (steps + choices) and quizzes (questions + options) with validation | C |
| Shared translatable-field admin component (EN/KN/HI tabs + completeness indicator) | B (used by C) |
| Draft scenarios and quizzes for assigned categories | All |

**Deliverables:** working scenario and quiz flows with persistence; first scenarios/quizzes entered via admin.

**Status:** built. Learner side: scenario list and player (channel mock-ups for SMS, WhatsApp, email, call, website, social), quiz list, one-question-at-a-time quiz player, server-side scoring Server Action, result page with explanations, saved attempts. Admin side: list, create and edit screens for quizzes (questions and options) and scenarios (steps and choices), a language bar with a "complete / N missing" indicator per language, validation in plain words (one correct option, at least one safe choice per step, English required, reviewer needed to publish), and all-or-nothing saving through two database functions (`supabase/migrations/005_admin_save_functions.sql`). Checked by 90 unit tests and 41 database tests; the editors and players were exercised in the browser with fake data. **Not yet run against a real Supabase project:** the exit criteria below, including "admin can create a quiz with 5 questions without SQL", must be ticked by the team after connecting one (run migration 005 as well).

**Exit criteria**

- [ ] A learner can finish a scenario and a quiz and see correct results in all three languages.
- [ ] Correct answers are not present in the page data while the quiz is being taken (checked in browser dev tools).
- [ ] Unit tests for scoring pass.
- [ ] Admin can create a quiz with ≥ 5 questions without touching SQL.

---

### Phase 5 — Progress, Achievements and Dashboard (Weeks 7–8)

**Goal:** learners see their progress and are rewarded.

| Task | Owner |
|---|---|
| Learner dashboard (summary cards, continue learning, category progress, recent activity) | A |
| Progress page (per-category completion, quiz history, score-over-time chart with Recharts) | A |
| Badge rules engine as pure functions + unit tests; award badges after progress events | A |
| Achievements page (earned and locked badges) | A |
| Support: expose progress queries, badge trigger points | C / B |

**Exit criteria**

- [ ] Percentages on the dashboard match manual counts for a test account.
- [ ] Badges award exactly once and show correctly in all languages.
- [ ] Chart components are loaded only on the pages that use them.

> **Status (built):** dashboard, progress (Recharts chart loaded lazily, only on this page) and achievements pages are done, with a "new badge" message after a lesson, scenario or quiz. Badges are checked in `src/lib/badges/award.ts` after each of those actions and saved with "insert, ignore duplicates", so the database itself guarantees once-only awards (tested in `scripts/check-db.mjs`). The numbers are calculated in `src/lib/progress/calc.ts` (unit-tested). The exit criteria above are for the team to tick once Supabase is connected and a test account has been checked by hand.

---

### Phase 6 — Admin Dashboard Completion (Weeks 6–9)

**Goal:** the team can run the platform without developer help.

| Task | Owner |
|---|---|
| Admin CRUD for categories, lessons (Markdown textarea with preview), resources | B |
| Publish workflow: status controls; refuse to publish without reviewer name/date; friendly error | A |
| Archive-instead-of-delete behaviour for content with learner data | A |
| Draft preview "as learner" | B |
| Badge editing | A |
| Admin analytics page: learners, sign-ups over time, completions per category, average score per quiz, most-missed questions (Recharts) | A |

**Exit criteria**

- [ ] An admin can create, translate, review-stamp, publish and archive each content type.
- [ ] Trying to publish without reviewer details is blocked by the database.
- [ ] Analytics numbers match direct database counts.

> **Status (built):** admin screens to create, translate, review-stamp, publish and archive **lessons** (Markdown text with preview, plus "Preview as learner") and **resources**; to create and edit **topics** and **badges** (hidden rather than deleted); and Archive / Restore-as-draft buttons on every content list (lessons, scenarios, quizzes, resources). Nothing in the admin area deletes content, so learner progress is always kept (the database also refuses to delete a lesson that learners have worked on). Restoring always goes back to *draft*, never straight to published. Publishing without a reviewer name and date is stopped three times: the editor, the server action and the database. The overview now shows waiting-for-review counts and four charts (new learners per week, completions per topic, average score per quiz, most-missed questions) with a "Show as a table" version of each. The numbers come from one database function, `admin_analytics()` (`supabase/migrations/006_admin_analytics.sql`), which the database tests compare with direct counts. Checked by 130 unit tests and 74 database tests; the editors, lists and charts were exercised in the browser with fake data. **Not yet run against a real Supabase project:** the exit criteria above are for the team to tick after connecting one (run migration 006 as well). **Not built:** "Preview as learner" for scenarios and quizzes (only lessons), and changing a user's role from the admin area (the first admin is still made in the Supabase table editor; the Learners page stays read-only as the requirements say).

---

### Phase 7 — Content, Translation and Polish (Weeks 9–10)

**Goal:** real content is in, the product feels finished and is accessible.

| Task | Owner |
|---|---|
| Enter all approved content through the Admin dashboard (≥ 6 categories, ≥ 12 lessons, ≥ 6 scenarios, ≥ 6 quizzes, ≥ 8 resources) | All (by assigned categories) |
| Kannada and Hindi translation and native-speaker review | All + reviewer |
| Accessibility pass: keyboard, focus, labels, contrast, headings, alt text; fix Lighthouse findings | B (lead), all |
| Text-size control, print view *(Should / Could)* | B |
| Responsive polish at 360 / 768 / 1024 / 1440 px | All |
| Friendly empty, loading and error states; 404 page | All |
| **Feature freeze at the end of Week 10:** only bug fixes after this point | All |

**Exit criteria**

- [ ] ≥ 80 % of published content available in all three languages.
- [ ] 100 % of published content has reviewer name and date.
- [ ] Lighthouse accessibility ≥ 90 on five key pages × three languages.
- [ ] No horizontal scrolling at 360 px on any page.

> **Status (tools and polish built; content still to do):** *Built:* text-size buttons (three sizes, remembered, applied before first paint); "Print this lesson" with print styles that hide menus and buttons; a loading message for slow pages; the existing localized 404 and error pages; and **Admin → Content readiness** (`/admin/readiness`), which checks the first two exit criteria above from live data: counts against the 6 / 12 / 6 / 6 / 8 targets, translation coverage per language against 80 %, published items missing reviewer name or date, and a to-do list of what is missing in Kannada or Hindi. Its calculation is unit-tested (`src/tests/readiness.test.ts`). *Measured on the built site with no database connected (so on the pages that show without data, plus fake-data previews of every data-driven screen):* Lighthouse accessibility 100 on every page and language tested, and no horizontal scrolling at 360 px in all three languages, including at the largest text size, nor at 768, 1024 and 1440 px. *Not done, and not Claude's to do:* entering the approved content, native-speaker review of the Kannada and Hindi drafts, reviewer stamps from faculty, and a manual keyboard and screen-reader pass on the real data pages. The first two exit criteria stay unticked until the team has done this and the Content readiness page shows green. The seed file's sample lessons are not faculty-approved: archive them before launch.

---

### Phase 8 — Testing, Documentation and Demo (Weeks 11–12)

**Goal:** prove it works, document it, and present it.

| Task | Owner |
|---|---|
| Run the full manual test sheet (≥ 25 cases) and fix defects | C (lead), all |
| Security checks: negative RLS tests, repository secret scan, role-escalation test | A |
| Performance: Lighthouse on Landing and Lesson; fix big issues | B |
| Cross-browser and device test table with screenshots | All |
| Usability test with ≥ 5 users (≥ 2 seniors); summarise results; apply quick fixes | C (lead), all |
| Documentation: README polish, ER diagram export, user guide, test report | A / B / C (split) |
| Final project report and presentation slides | All |
| Demo rehearsal (2 full run-throughs); pre-demo checklist (Supabase project awake, demo accounts ready, backup screenshots/video) | All |

**Exit criteria**

- [ ] All Must requirements pass; ≥ 80 % of Should implemented.
- [ ] Evidence folder complete for every engineering outcome EO-1 … EO-14.
- [ ] Production site stable for the last 3 days with no blocking bug.
- [ ] Report and slides reviewed by all three members.

> **Status (documents and automated checks built; team work to do):** *Built:* `npm run check:security` (also in CI); `docs/TEST_PLAN.md` (29 manual test cases, 3 hand-run security checks, usability test sheet, browser and device table); `docs/REQUIREMENTS_STATUS.md` (all 97 requirements with status: 68 of 68 Must and 20 of 21 Should built, the 21st partly; 5 Could not built); `docs/USER_GUIDE.md` (learners and admins); `docs/DEMO_GUIDE.md` (pre-demo checklist, 10-minute run, likely questions); `docs/EVIDENCE.md` (proof for EO-1 to EO-14, automated test report, report and slide outlines); Lighthouse summaries for Home and Learn in `docs/evidence/lighthouse-local/`. *Measured:* Lighthouse mobile performance, accessibility and best practices all 100 on Home and Learn in three languages, **on a local build with no data**; chart code does not load on public pages. *Not done, and only the team can do it:* running the 29 manual cases and fixing defects, the usability test with 5 or more people (2 or more seniors), the browser and device table, Lighthouse on the deployed site and on a real lesson page, the 3-day stability record, the final report, the slides and two rehearsals. All exit criteria above stay unticked until then. Nothing has been tested against a real Supabase project.

---

## 3. Dependencies (what blocks what)

```
Phase 1 approval
   └─► Phase 2: schema + auth (A)  ─┬─► Phase 3 saves progress (A) ─► Phase 5 dashboard (A)
                                    ├─► Phase 4 saves attempts (C)  ─► Phase 5 charts/badges (A)
                                    └─► Phase 6 admin guard (A)
        UI kit + i18n (B) ──────────┬─► every page built by A and C
                                    └─► Admin translatable field (B) ─► Admin forms (B, C)
        Faculty content approval ───► Phase 7 publishing (blocks demo content)
```

**Early hand-offs (critical path):** (1) A's schema and RLS by end of Week 2; (2) B's UI kit and i18n by end of Week 3; (3) faculty-approved content for at least two categories by end of Week 6.

---

## 4. If We Fall Behind: the "Cut Line"

Drop from the bottom up. Items above the line are the minimum for a successful project.

| Order of dropping | Item |
|:--:|---|
| 1st | Could items (Google sign-in, account deletion, import/export, print view, role UI, badge toast) |
| 2nd | Text-size control; lesson search and filters |
| 3rd | Admin analytics beyond three simple counts; recent-activity list |
| 4th | Quiz shuffle; scenario channel mock-ups reduced to plain text styling |
| 5th | Kannada/Hindi translation of the **later** categories (fall back to English; keep two categories fully translated) |
| **Never drop** | Auth, RLS, three-language UI, lessons, scenarios, quizzes, progress, resource directory, admin content forms, review gate, accessibility basics |

---

## 5. Risk Register

| ID | Risk | Likelihood | Impact | Mitigation |
|:--:|---|:--:|:--:|---|
| R1 | Faculty content approval is slow | High | High | Name the reviewer in Phase 1; submit category by category; start with 2 categories; track approval dates |
| R2 | Kannada/Hindi translation quality or availability | Medium | High | Confirm translators in Phase 1; human review required; English fallback keeps the site usable |
| R3 | Team is new to Next.js App Router and RLS | High | Medium | Pair on the foundation; short learning tasks in Weeks 1–2; use official guides; ask for faculty mentoring |
| R4 | Scope creep ("let's also add…") | Medium | High | Anything not in REQUIREMENTS.md needs agreement by all three and goes below the cut line |
| R5 | Merge conflicts / overlapping work | Medium | Medium | File/folder ownership in TEAM_RESPONSIBILITIES.md; small pull requests; daily `git pull` |
| R6 | A team member is unavailable for a period | Medium | High | Every area has a named backup; pair reviews spread knowledge |
| R7 | Supabase free project paused / email limits during a demo | Medium | High | Pre-demo checklist; screenshots/video as backup; custom email provider or disabled confirmation for the demo |
| R8 | Poor accessibility for seniors found too late | Medium | High | Accessibility checks from Phase 2 onwards, not just in Phase 7; early test with a senior in Week 6 |
| R9 | Security mistake (exposed key, wrong RLS policy) | Low | High | `.env.local` ignored; negative tests; peer review of every RLS change |
| R10 | Breaking changes in framework versions | Low | Medium | Pin versions after Phase 2; follow the version's official docs |
| R11 | Late content entry crowds out testing | High | Medium | Content in Phase 3–6 as it is approved; feature freeze at end of Week 10 |

---

## 6. Review Checkpoints

Replace the dates once the college calendar is known.

| Checkpoint | Planned timing | What to show |
|---|---|---|
| **Review 0** | End of Week 1 | The five planning documents |
| **Review 1 (mid-semester)** | End of Week 5–6 | Deployed site: auth, languages, Learning Centre, first lessons; database and ER diagram |
| **Review 2** | End of Week 9 | Scenarios, quizzes, progress, admin, translated content |
| **Final** | Week 12 | Complete system, test and usability evidence, report, demo |

---

## 7. Ways of Working (summary)

Full details are in TEAM_RESPONSIBILITIES.md.

- **Weekly rhythm:** a 30-minute planning meeting at the start of the week; a 15-minute check-in mid-week; a short demo of finished work on the last day.
- **Task tracking:** GitHub Issues + a GitHub Projects board (To do → In progress → In review → Done), one issue per feature, labelled by module and phase.
- **Definition of Done for any feature:**
  1. Meets its requirement IDs.
  2. Works in English, Kannada and Hindi (no hard-coded text).
  3. Works at 360 px and 1440 px and by keyboard.
  4. Lint, type-check and build pass.
  5. Reviewed and approved by a teammate; merged to `main`; preview link checked.
  6. Test case written or updated in the test sheet.
