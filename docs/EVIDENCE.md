# Evidence index, test report and report outline

One place that says, for each engineering outcome (EO-1 to EO-14 in [PROJECT_PLAN.md](../PROJECT_PLAN.md)), **what proof exists today and what the team still has to collect**. Create a folder `docs/evidence/` for screenshots and reports and use the names below.

Status words: **Ready** = proof exists and can be re-run. **Partly** = some proof exists. **Team** = only the team can produce it (people, devices, the live site or real content).

## 1. Evidence by engineering outcome

| EO | Outcome | Status | Proof that exists now | What the team still collects |
|---|---|:-:|---|---|
| EO-1 | Functional completeness | Partly | [REQUIREMENTS_STATUS.md](REQUIREMENTS_STATUS.md): 68 of 68 Must, 20 of 21 Should built (+1 partly), 3 of 8 Could | Fill the pass/fail column using [TEST_PLAN.md](TEST_PLAN.md) on the live site. Save as `evidence/test-sheet-run1.pdf`. |
| EO-2 | Content volume | Team | **Admin → Content readiness** shows live counts against 6 / 12 / 6 / 6 / 8 | Enter approved content; screenshot the page showing "Target met" on every row; also confirm ≥ 48 quiz questions in total. `evidence/content-readiness.png` |
| EO-3 | Multilingual coverage | Partly | `npm run check:messages`: 564 interface keys identical in en, kn, hi | Content-readiness translation table at ≥ 80 % per language; screenshot. Name of the Kannada and Hindi reviewers. |
| EO-4 | Database quality | Ready | 16 tables with foreign keys (migrations 001 to 006); RLS on 16 of 16; 33 negative tests; ER diagram in [DATABASE_DESIGN.md](../DATABASE_DESIGN.md) | Export the ER diagram as an image (see section 4). Save the output of `npm run test:db` and `npm run check:security`. |
| EO-5 | Accessibility | Partly | Lighthouse accessibility 100 on every page and language tested in Phase 7 (local build, no data) | Re-run on the Vercel site for Home, Lesson, Quiz, Dashboard, Resources in en/kn/hi; save the 15 reports as `evidence/lighthouse-a11y/`. Do the keyboard test (M27). |
| EO-6 | Performance | Partly | Lighthouse (mobile settings) Home and Learn in en/kn/hi: performance 100, accessibility 100, best practices 100, LCP 0.8 s, layout shift 0. Summaries in `docs/evidence/lighthouse-local/`. **Measured on localhost without data.** | Run Lighthouse on the Vercel Home and a real Lesson page; save the reports; fix anything below 80. |
| EO-7 | Responsiveness | Partly | No sideways scrolling at 360, 768, 1024, 1440 px in three languages, also at largest text size (Phase 7, Chrome) | Browser and device table (TEST_PLAN section 4) with screenshots from four browsers and two phones. |
| EO-8 | Usability | Team | Test sheet and summary template (TEST_PLAN section 3) | 5 or more people, at least 2 seniors; the summary table. |
| EO-9 | Testing | Partly | 138 unit tests and 74 database tests pass; 29 manual cases written | Run the 29 manual cases. Save `npm run check` output. |
| EO-10 | Code quality | Partly | Strict TypeScript, 0 lint errors, formatting clean (`npm run check`); GitHub Actions workflow in `.github/workflows/ci.yml` | Screenshot of green CI history on `main` once the repository is on GitHub. |
| EO-11 | Team engineering practice | Team | | GitHub Insights: pull requests per member, reviews. |
| EO-12 | Security hygiene | Ready | `npm run check:security` (no secrets, no service-role key, `.env` ignored, RLS on all tables, safe links, no raw HTML injection); negative tests in `npm run test:db` | Run S1 to S3 by hand on the live site; save screenshots. Note: this is a repository check and test log, not an outside security review. |
| EO-13 | Deployment | Team | `.github/workflows/ci.yml`; README "Deploying (Vercel)" | Public URL, Vercel dashboard screenshot showing production and preview deployments. |
| EO-14 | Documentation | Partly | README, [USER_GUIDE.md](USER_GUIDE.md), [DEMO_GUIDE.md](DEMO_GUIDE.md), this file, planning documents | ER diagram image; a teammate's 30-minute README dry run (NFR-DOC-01); final project report (a first draft is in [FINAL_REPORT.md](FINAL_REPORT.md)). |

Exit criterion "production site stable for the last 3 days": record it in a small table (date, checked by, any problem) once the site is live.

## 2. Test report: automated tests

Last full run: `npm run check` finished with no errors.

| Check | Result |
|---|---|
| Lint (ESLint) | 0 errors, 0 warnings |
| Types (TypeScript strict) | 0 errors |
| Formatting (Prettier) | clean |
| Interface text (`check:messages`) | 564 keys, identical in en, kn, hi |
| Security hygiene (`check:security`) | 7 of 7 checks pass |
| Unit tests (Vitest) | 138 pass, 0 fail: quiz and scenario scoring, badge rules, progress maths, translation fallback, lesson search and filters, Markdown safety, admin validation, content readiness |
| Database tests (PostgreSQL engine, all migrations and the seed) | 74 pass, 0 fail: constraints, publish gate, Row Level Security, 33 "must be refused" cases, admin analytics against direct counts |
| Production build | succeeds |
| Lighthouse (local build, no data) | accessibility 100 and performance 100 on Home and Learn, three languages |

**What these do not show:** the app has never run against a real Supabase project, so sign-up emails, real content, the live Vercel site and real devices are untested. The browser checks used sample data. Report that limit in the final report.

## 3. Test report: manual tests (fill in after the runs)

| Run | Date | Site version | Tester | Cases passed | Failed | Blocked | Issues raised |
|---|---|---|---|---:|---:|---:|---|
| 1 | | | | | | | |
| 2 (after fixes) | | | | | | | |

List every failed case with its issue number and how it was fixed. A report that shows defects found and fixed is stronger than one with none.

## 4. ER diagram export

The diagram is already in [DATABASE_DESIGN.md](../DATABASE_DESIGN.md) as Mermaid text (it shows on GitHub). For the report and slides: copy the Mermaid block into <https://mermaid.live>, choose **PNG** (or SVG), and save it as `docs/evidence/er-diagram.png`.

## 5. Final project report: outline

Suggested chapters (aim for 30 to 40 pages). The planning documents already contain most of the text for chapters 1 to 4.

1. **Introduction**: problem (digital fraud affects students, adults and seniors), aim, scope, and what the project is not (not a scanner). Use only cited, faculty-approved facts; if you cannot cite a statistic, leave it out.
2. **Requirements**: users and roles, Must/Should/Could summary, non-functional goals (from REQUIREMENTS.md and REQUIREMENTS_STATUS.md).
3. **Design**: architecture (Next.js, Supabase, Vercel), database design and ER diagram, security design (RLS, two-layer admin protection), multilingual design, accessibility choices for senior users.
4. **Implementation**: modules 1 to 10, with one screenshot each; the publish gate; scoring on the server; how translation fallback works; what was hard.
5. **Testing**: strategy (unit, database, manual, accessibility, performance, usability), results from sections 2 and 3, defects found and fixed, usability summary.
6. **Results**: the EO table with evidence, content figures (topics, lessons, scenarios, quizzes, resources, languages).
7. **Limitations and future work**: not load-tested; Kannada and Hindi quality depends on reviewers; features not built (delete account, export/import, role screen, shuffle, preview for scenarios and quizzes); no outside security audit; ideas such as more languages, SMS reminders, school and college partnerships.
8. **Conclusion**, **References**, **Appendices** (test sheet, usability sheet, team contribution table from TEAM_RESPONSIBILITIES.md).

## 6. Presentation slides: outline (12 to 14 slides)

1. Title, team, guide, college.
2. The problem (one cited fact, one real-life example kept anonymous).
3. Who it is for (students, adults, senior citizens) and the goal.
4. What it is and is not (education, not a scanner).
5. The learning path: Learn, Practise, Test (screenshot).
6. Three languages (screenshots in en, kn, hi).
7. Made for seniors: large text, simple menu, keyboard use, text-size buttons.
8. Scenarios and quizzes (screenshots).
9. Progress and badges.
10. Admin and faculty review: the publish gate and the Content readiness page.
11. Architecture and database (ER diagram).
12. Security and privacy: RLS, negative tests, minimum data.
13. Testing and results (EO table: numbers, not adjectives).
14. Limitations, future work, thank you and questions.

Every member should present at least one section and be able to answer questions on any slide ([DEMO_GUIDE.md](DEMO_GUIDE.md), section 3).
