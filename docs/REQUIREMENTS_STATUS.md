# Requirement status (evidence for EO-1)

This table lists every functional requirement from [REQUIREMENTS.md](../REQUIREMENTS.md) with its priority, whether it is **built in code**, and how it has been checked so far.

**Read this honestly.** "Built" means the feature exists in the code. It does **not** yet mean "passed on the live site": nothing has been run against a real Supabase project. The "Pass / fail" column is for the team to fill in during the manual tests in [TEST_PLAN.md](TEST_PLAN.md).

How it was checked (codes used below):

- **U** = automated unit test (`npm test`)
- **D** = database test on a real PostgreSQL engine (`npm run test:db`)
- **B** = looked at in the browser with sample data (no database connected)
- **R** = code review only
- **T** = needs a manual test on the live site (see the test case numbers in TEST_PLAN.md)

## Summary

| Priority | Total | Built | Not built |
|---|---:|---:|---:|
| Must | 68 | 68 | 0 |
| Should | 21 | 20 (+1 partly) | 0 |
| Could | 8 | 3 | 5 |

Should: 20 of 21 built in full, and the 21st (ADM-10) is built for lessons only, so at least **95 %** are in place (target: 80 %).
The Could items that were deliberately **not** built: FR-AUTH-11 (delete account), FR-AUTH-12 (Google sign-in), FR-QUIZ-08 (shuffle), FR-ADM-14 (JSON/CSV export and import), FR-ADM-15 (role screen).

## Table

| ID | Pri | Built | Checked | Manual test | Pass / fail |
|---|:-:|:-:|:-:|:-:|:-:|
| FR-LAND-01 Explains what CyberShield is | Must | Yes | B | M01 | |
| FR-LAND-02 Start Learning, Register, Log in actions | Must | Yes | B | M01 | |
| FR-LAND-03 Fraud categories listed, linking to Learning Centre | Must | Yes | B, R | M01 | |
| FR-LAND-04 Learn → Practise → Test in three steps | Must | Yes | B | M01 | |
| FR-LAND-05 Educational / not-a-scanner notice, link to resources | Must | Yes | B | M01 | |
| FR-LAND-06 Language switcher visible without scrolling | Must | Yes | B | M01, M20 | |
| FR-LAND-07 Footer with About, Privacy, Resources | Should | Yes | B | M01 | |
| FR-LAND-08 No statistic without a cited source | Must | Yes (none shown) | R | M01 | |
| FR-AUTH-01 Register with name, email, password, language, age group | Must | Yes | U, B | M02 | |
| FR-AUTH-02 Log in and log out | Must | Yes | U, B | M03 | |
| FR-AUTH-03 Email verification link | Must | Yes (Supabase setting) | R | M02 | |
| FR-AUTH-04 Password reset by email | Must | Yes | R | M04 | |
| FR-AUTH-05 New accounts get the learner role | Must | Yes | D | M02 | |
| FR-AUTH-06 Learner pages redirect to login and back | Must | Yes | B (redirect checked) | M05 | |
| FR-AUTH-07 Admin pages only for admins | Must | Yes | D, R | M06 | |
| FR-AUTH-08 Errors shown next to the field in plain words | Must | Yes | U, B | M02, M03 | |
| FR-AUTH-09 Saved language applied after login | Should | Yes | R | M20 | |
| FR-AUTH-10 Profile page (name, language, age group, password) | Should | Yes | U, R | M21 | |
| FR-AUTH-11 Delete account | Could | **No** | | | |
| FR-AUTH-12 Google sign-in | Could | **No** | | | |
| FR-AUTH-13 Never asks for bank details, OTP, ID | Must | Yes (no such fields) | R | M25 | |
| FR-DASH-01 Greeting and overall progress % | Must | Yes | U, B | M10 | |
| FR-DASH-02 Summary cards | Must | Yes | U, B | M10 | |
| FR-DASH-03 Continue learning card | Must | Yes | U, B | M10 | |
| FR-DASH-04 Progress per category | Should | Yes | U, B | M10 | |
| FR-DASH-05 Recent activity (last 5) | Should | Yes | U, B | M10 | |
| FR-DASH-06 Latest badge | Could | Yes | B | M10 | |
| FR-LEARN-01 Categories with icon, name, description, lesson count | Must | Yes | B | M07 | |
| FR-LEARN-02 Lessons in order with difficulty and minutes | Must | Yes | B, U | M07 | |
| FR-LEARN-03 Structured lesson content | Must | Yes (Markdown headings) | B | M07 | |
| FR-LEARN-04 Mark lesson complete; visitor sees login prompt | Must | Yes | R | M08 | |
| FR-LEARN-05 Only published content visible | Must | Yes | D | M07, M24 | |
| FR-LEARN-06 Previous / Next lesson | Must | Yes | U | M07 | |
| FR-LEARN-07 "Reviewed by … on …" | Should | Yes | B | M07 | |
| FR-LEARN-08 Links to related scenario and quiz | Should | Yes | R | M07 | |
| FR-LEARN-09 Keyword search | Should | Yes | U | M09 | |
| FR-LEARN-10 Filter by audience and difficulty | Should | Yes | U | M09 | |
| FR-LEARN-11 Print-friendly lesson | Could | Yes | B (PDF printed) | M23 | |
| FR-SCEN-01 Scenarios listed by category | Must | Yes | R | M11 | |
| FR-SCEN-02 One step at a time, 2–4 choices | Must | Yes | B | M11 | |
| FR-SCEN-03 Immediate feedback, then continue | Must | Yes | B | M11 | |
| FR-SCEN-04 Summary: safe decisions, key lessons, lesson link | Must | Yes | U, B | M11 | |
| FR-SCEN-05 Attempt saved | Must | Yes | D | M11 | |
| FR-SCEN-06 Replay | Should | Yes | B | M11 | |
| FR-SCEN-07 Channel mock-ups labelled "Example only" | Should | Yes | B | M11 | |
| FR-SCEN-08 No real links, numbers or brands | Must | Yes (content rule) | R | M25 | |
| FR-SCEN-09 Back to scenarios at every step, no timers | Must | Yes | B | M11 | |
| FR-QUIZ-01 Quizzes listed by category | Must | Yes | R | M12 | |
| FR-QUIZ-02 Multiple choice, one correct option | Must | Yes | D, U | M12 | |
| FR-QUIZ-03 One question at a time, progress, go back | Must | Yes | B | M12 | |
| FR-QUIZ-04 Server-side scoring, pass mark 60 % | Must | Yes | U, D | M12 | |
| FR-QUIZ-05 Result shows answers, correct answer, explanation | Must | Yes | B | M12 | |
| FR-QUIZ-06 Attempts saved, unlimited retakes | Must | Yes | D | M12 | |
| FR-QUIZ-07 Best and latest score on Progress page | Must | Yes | U, B | M13 | |
| FR-QUIZ-08 Shuffle | Could | **No** | | | |
| FR-QUIZ-09 No timer | Must | Yes | R | M12 | |
| FR-PROG-01 Overall and per-category completion | Must | Yes | U, B | M13 | |
| FR-PROG-02 Quiz attempt history table | Must | Yes | B | M13 | |
| FR-PROG-03 Score chart | Should | Yes | B | M13 | |
| FR-PROG-04 Achievements page, earned and locked | Must | Yes | B | M14 | |
| FR-PROG-05 Badges awarded automatically | Must | Yes | U, D | M14 | |
| FR-PROG-06 New-badge message | Should | Yes | B | M14 | |
| FR-PROG-07 Progress readable as text | Must | Yes | B | M13 | |
| FR-LANG-01 Language switcher on every page | Must | Yes | B | M20 | |
| FR-LANG-02 All interface text in three languages | Must | Yes | script (564 keys) | M20 | |
| FR-LANG-03 Content stored per language | Must | Yes | D | M20 | |
| FR-LANG-04 English fallback with notice | Must | Yes | U, B | M20 | |
| FR-LANG-05 Language in the address, remembered | Must | Yes | B | M20 | |
| FR-LANG-06 Kannada and Hindi display correctly | Must | Yes | B (Chrome) | M20, M26 | |
| FR-LANG-07 Three-language admin forms with progress | Should | Yes | B | M17 | |
| FR-LANG-08 Dates and numbers per language | Could | Yes | U | M20 | |
| FR-RES-01 Resource list with type, description, phone, website | Must | Yes | B | M15 | |
| FR-RES-02 "Where to report fraud" section on top | Must | Yes | B | M15 | |
| FR-RES-03 Filter by type, search by name | Should | Yes | U | M15 | |
| FR-RES-04 External links in new tab with a note | Must | Yes | R, security script | M15 | |
| FR-RES-05 Tap-to-call | Should | Yes | R | M15 | |
| FR-RES-06 "Last verified" date | Must | Yes | R | M15 | |
| FR-RES-07 Only verified resources published | Must | Yes | D | M24 | |
| FR-ADM-01 Admin area only for admins | Must | Yes | D, R | M06 | |
| FR-ADM-02 Categories: create, edit, archive | Must | Yes | D, B | M16 | |
| FR-ADM-03 Lessons with three languages and Markdown | Must | Yes | U, D, B | M17 | |
| FR-ADM-04 Scenarios with steps and choices | Must | Yes | U, D, B | M18 | |
| FR-ADM-05 Quizzes with questions and options | Must | Yes | U, D, B | M18 | |
| FR-ADM-06 Resources | Must | Yes | U, D, B | M16 | |
| FR-ADM-07 Status flow, blocked without reviewer | Must | Yes | D | M19 | |
| FR-ADM-08 Archive, not delete | Must | Yes | D | M19 | |
| FR-ADM-09 Form validation | Must | Yes | U | M17, M18 | |
| FR-ADM-10 Preview as learner | Should | **Partly** (lessons only) | B | M17 | |
| FR-ADM-11 Badge editing | Should | Yes | U, D | M16 | |
| FR-ADM-12 Read-only learner list, no emails | Should | Yes | R | M22 | |
| FR-ADM-13 Analytics page | Should | Yes | D, B | M22 | |
| FR-ADM-14 Export / import | Could | **No** | | | |
| FR-ADM-15 Role management screen | Could | **No** (first admin made in Supabase) | | | |
| FR-GEN-01 About page | Must | Yes | B | M01 | |
| FR-GEN-02 Privacy page | Must | Yes | B | M01 | |
| FR-GEN-03 Friendly 404 and error pages | Must | Yes | B | M25 | |
| FR-GEN-04 Loading states | Should | Yes | R | M25 | |

Also built beyond the requirements list: **Admin → Content readiness** (checks the launch targets from live data).

## Non-functional requirements: what is already measured

| NFR | Result so far | Where |
|---|---|---|
| NFR-ACC-02 Lighthouse accessibility ≥ 90 | 100 on every page and language tested | Phase 7 runs (Home and Learn summaries saved in `docs/evidence/lighthouse-local/`): **re-run and save reports on the live site** |
| NFR-PERF-01 Lighthouse performance ≥ 80 (mobile) | 100 on Home and Learn in en/kn/hi, **on localhost with no data**. The lesson page itself is not measured yet | Re-run on the Vercel site |
| NFR-PERF-02 Charts load only where needed | Yes (`next/dynamic`; home page loads no chart code) | Phase 8 check |
| NFR-RESP-01 360 to 1440 px, no sideways scroll | No overflow at 360, 768, 1024, 1440 px in three languages, also at the largest text size | Phase 7 |
| NFR-SEC-01 RLS on all tables | 16 of 16 (migration scan and database test) | `npm run check:security`, `npm run test:db` |
| NFR-SEC-03 No secret keys, no service-role key | Passed | `npm run check:security` |
| NFR-SEC-04 / -07 Negative tests | 33 negative database tests (learner cannot become admin, cannot write content, cannot touch another learner's data) | `npm run test:db` |
| NFR-SEC-06 `rel="noopener noreferrer"` | Passed. **HTTPS-only needs checking on Vercel** | script |
| NFR-I18N-01 Message keys identical | 564 keys identical | `npm run check:messages` |
| NFR-TEST-02 ≥ 10 unit tests | 138 unit tests | `npm test` |
| NFR-MAINT-01 Strict TypeScript, 0 lint errors | Passed | `npm run check` |
| NFR-USE-05 Usability test, NFR-RESP-02 browser table, NFR-I18N-03 / NFR-CONT-01 content coverage, NFR-DOC-01 30-minute setup | **Not done: needs people, devices or the real content** | TEST_PLAN.md sections 3 and 4 |
