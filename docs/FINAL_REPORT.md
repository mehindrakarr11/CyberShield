# CyberShield: Cyber Safety and Digital Fraud Awareness Platform

**Final Project Report: DRAFT 1**

> **How to use this draft (delete this box before submitting)**
>
> - Text in **[square brackets]** is for you to fill in: names, college details, dates, and every result that only you can collect (manual tests, usability test, live-site measurements).
> - Everything else describes what is actually in the repository today and was checked against the code and the test runs. Where something was **not** done or **not** measured, the draft says so. Keep those statements honest; evaluators value them.
> - Rewrite in your own words wherever you can, and make sure each of you can explain every section in the viva. Add screenshots where marked **[Figure]**.
> - Facts about the real world (fraud figures, helpline numbers, laws) are deliberately **left out**. Add them only from sources your faculty approve, with a citation.

---

## Title page

| | |
|---|---|
| **Project title** | CyberShield: Cyber Safety and Digital Fraud Awareness Platform |
| **Submitted by** | [Student A name, roll no.], [Student B name, roll no.], [Student C name, roll no.] |
| **Programme** | B.E. Computer Science and Business Systems (CSBS), 5th semester |
| **Guide** | [Faculty guide name and designation] |
| **Department / College** | [Department], [College name, city] |
| **University** | [University name] |
| **Academic year** | [Year] |
| **Live site** | [Vercel address] |
| **Source code** | [GitHub repository address] |

## Certificate and declaration

[Use your college's standard certificate and declaration pages.]

## Acknowledgements

[Thank the guide, the faculty reviewers of the content, the Kannada and Hindi reviewers, and the people who took part in the usability test.]

## Abstract

Many people, especially senior citizens and first-time smartphone users, do not know the warning signs of digital fraud, and much of the good advice that exists is scattered, text-heavy and available mostly in English. CyberShield is an educational website that teaches people to recognise and respond to digital fraud. Each topic follows three steps: a short **lesson**, an interactive **scenario** where the learner chooses what to do in a realistic but fictional situation and gets immediate feedback, and a **quiz** with explanations. Learners see their progress and earn badges. The site works in English, Kannada and Hindi, uses large text and a simple menu for senior users, and shows who reviewed each piece of content and when. Administrators add and translate content through a dashboard; the database refuses to publish anything without a faculty reviewer's name and date.

The system is built with Next.js, TypeScript, Tailwind CSS, Supabase (Authentication and PostgreSQL), Recharts and Vercel. Security rests on Row Level Security in the database, enabled on all 16 tables and checked by 33 automated "must be refused" tests. The code is covered by 138 unit tests and 74 database tests, and measured accessibility, performance and responsive layout checks on the built site gave the results in Chapter 6. CyberShield deliberately does **not** scan links, detect fraud or test security. [Add one sentence on your final content volume and test results once you have them.]

**Keywords:** digital fraud awareness, cyber safety, multilingual education, accessibility, senior citizens, Next.js, Supabase.

## Table of contents

[Generate from the headings in your word processor.] List of figures · List of tables · List of abbreviations (see the glossary in PROJECT_PLAN.md §12).

---

## 1. Introduction

### 1.1 Background and problem

Digital fraud such as payment (UPI) fraud, phishing messages, fake bank calls, and lottery and job scams affects people who simply do not know the warning signs. Senior citizens and first-time smartphone users are especially exposed, and many are more comfortable in Kannada or Hindi than in English. Good advice exists, but it is scattered, text-heavy and rarely practised. [Add one or two cited, faculty-approved facts here if you want to quantify the problem. If you cannot cite a source, leave the numbers out.]

### 1.2 Aim and objectives

**Aim:** to build a free, easy-to-use website that helps students, senior citizens and the general public recognise and respond to digital fraud.

**Objectives**

1. Teach through a three-step path: Learn, Practise, Test.
2. Provide the content in English, Kannada and Hindi.
3. Make the site usable by senior citizens (large text, simple navigation, plain language, no timers).
4. Publish only faculty-reviewed content, and make this rule impossible to bypass by accident.
5. Let the team add, translate, review and publish content without developer help.
6. Show learners their progress and recognise it with badges.
7. Point every learner to official places to report fraud.
8. Keep the platform itself trustworthy: collect minimal data, never ask for sensitive details, and protect data with database-level rules.

### 1.3 Scope

**In scope:** ten modules: landing page, registration and login, learner dashboard, learning centre, scenarios, quizzes, progress and achievements, three-language support, resource directory (including "where to report fraud") and an admin content dashboard.

**Out of scope, on purpose:** scanning links or messages, detecting fraud or malware, penetration or security testing, filing complaints for the user, and any request for bank details, card numbers, OTPs or government ID numbers. CyberShield is an awareness platform, not a security tool.

### 1.4 Intended users

| Role | What they can do |
|---|---|
| **Visitor** (not logged in) | Read lessons, use the resource directory, switch language. |
| **Learner** (registered) | Everything above, plus mark lessons complete, play scenarios, take quizzes, see progress and badges, edit their profile. |
| **Admin** | Manage all content and badges, see analytics and a read-only learner list (no emails). |

### 1.5 Organisation of this report

Chapter 2 lists the requirements, Chapter 3 the design, Chapter 4 the implementation, Chapter 5 the testing approach, Chapter 6 the results, and Chapter 7 the limitations and future work. Chapter 8 concludes.

---

## 2. Requirements

The full list is in `REQUIREMENTS.md`; the status of every item is in `docs/REQUIREMENTS_STATUS.md`.

### 2.1 Functional requirements

There are 97 functional requirements in 11 groups, each with a priority (MoSCoW):

| Priority | Number | Built |
|---|---:|---|
| Must | 68 | 68 |
| Should | 21 | 20 in full, 1 partly (preview-as-learner works for lessons only) |
| Could | 8 | 3 |

The Could items not built are: delete own account, Google sign-in, shuffled quiz questions, export and import of content, and a screen to make someone an admin. "Built" means present in the code; the pass/fail result on the live site is in Chapter 6. [Update these figures if anything changes.]

### 2.2 Non-functional requirements

The measurable goals, each with a stated way to prove it, were:

| Area | Goal |
|---|---|
| Usability | 18 px body text; 44 px tap areas; at most 6 menu items; no timers or flashing; ≥ 80 % of at least 5 test users (at least 2 seniors) complete four basic tasks |
| Accessibility | WCAG 2.1 AA target; Lighthouse accessibility ≥ 90 on five key pages in three languages; keyboard-only use |
| Responsiveness | 360 px to 1440 px, no sideways scrolling; latest two versions of Chrome, Edge, Firefox, Safari; Android Chrome and iPhone Safari |
| Performance | Lighthouse performance ≥ 80 on mobile for Landing and Lesson; chart code loaded only where needed |
| Security | Row Level Security on 100 % of tables; no secret keys in the repository; learners cannot become admins or read other learners' data; server-side validation |
| Privacy | Minimum data (name, email, language, age group); privacy page; no emails shown to admins |
| Multilingual | No hard-coded text; identical message keys; ≥ 80 % of published content in all three languages |
| Content | 100 % of published content has a reviewer name and date |
| Process | Strict TypeScript and zero lint errors; at least 25 manual test cases and 10 automated tests; README that lets a new person run the project in 30 minutes |

### 2.3 Design drivers

Five ideas shaped every decision: **senior-friendly** (a requirement, not decoration), **multilingual from day one**, **faculty-approved content only**, **safe by design** (a fraud-awareness site must itself be trustworthy), and **a small student project** (prefer fewer moving parts).

---

## 3. System design

### 3.1 Technology choices

| Technology | Role | Why chosen |
|---|---|---|
| Next.js 16 (App Router) | Website and server-side code in one project | No separate backend to build and host |
| TypeScript (strict) | Language | Catches mistakes before running; helps three people share one codebase |
| Tailwind CSS 4 | Styling | Consistent design from a small set of colours and sizes |
| Supabase | Login (Auth) and PostgreSQL database | No need to write our own login system or API server; free tier suits a college project |
| Recharts | Charts | Loaded only on the pages that need it |
| Lucide React | Icons | Always shown with a text label |
| GitHub, Vercel | Teamwork, automatic checks, hosting | Pull requests, CI, preview link per change |

Deliberately **not** used: Redux, a separate Express API, an ORM, GraphQL, Docker, a CMS, and any AI feature. Each would have added learning cost without helping the project goals. The planned `next-intl` library was also dropped in favour of a short dictionary loader, which Next.js's own documentation describes and which needs no extra library.

### 3.2 Architecture

**[Figure: architecture diagram. Copy the Mermaid block from PROJECT_PLAN.md §4.1 into https://mermaid.live and export it as PNG.]**

The browser talks only to the Next.js application on Vercel. Server Components read data; Server Actions save progress, score quizzes and handle admin edits; a `proxy.ts` file refreshes the login session, picks the language and redirects visitors away from learner and admin pages. The application talks to Supabase using the signed-in user's own login, so the **database rules (Row Level Security) decide what each person may read or write**. Route guards are only a convenience: hiding a button is not security.

### 3.3 Database design

**[Figure: ER diagram. Export the Mermaid diagram in DATABASE_DESIGN.md as PNG.]**

The database has 16 tables, created by six numbered migration files:

| Group | Tables |
|---|---|
| People | `profiles` (extends the login account; holds name, language, age group, role) |
| Content | `categories`, `lessons`, `scenarios`, `scenario_steps`, `scenario_choices`, `quizzes`, `quiz_questions`, `quiz_options`, `resources`, `badges` |
| Learner activity | `lesson_progress`, `scenario_attempts`, `quiz_attempts`, `quiz_attempt_answers`, `user_badges` |

Key design decisions:

- **Translations live in the same row** as JSON text (`{"en": …, "kn": …, "hi": …}`). One row per lesson or question keeps queries and admin forms simple. The trade-off is that the database cannot force every language to exist, so the application checks this and always requires English. If a translation is missing, the English text is shown with a notice.
- **Review is enforced by the database.** A check rule refuses to publish any lesson, scenario, quiz or resource unless a reviewer name and review date are present.
- **Archive, not delete.** Content that learners have used cannot be deleted; it can only be archived, so quiz history stays intact.
- **Progress percentages are calculated, not stored**, so they can never be out of date.
- **Saved attempts cannot be edited**, and a quiz score cannot exceed the number of questions.
- Foreign-key columns that are used in lookups are indexed (migration 004).

### 3.4 Security design

1. **Row Level Security on all 16 tables**, with an explicit policy for each. Visitors read only published content; learners read and write only their own activity; only admins write content.
2. **Two layers on admin pages:** a route guard for a good user experience, and database policies as the real protection.
3. **Only the public (publishable) Supabase key is used.** The privileged service-role key is not used anywhere.
4. **Server-side scoring.** The correct answers of an open quiz are never sent to the browser; the server scores the answers.
5. **Validation on the server** for every form, using the same schemas as the browser forms.
6. **Safe rendering.** Lesson text is Markdown rendered without raw HTML; external links open with `rel="noopener noreferrer"`.
7. **Privacy.** Name, email, preferred language and age group are the only personal data. Admin screens never show emails.

### 3.5 Multilingual design

The language is part of the address (`/en`, `/kn`, `/hi`), so links can be shared and screen readers get the right language. Interface text is in three message files that a script proves to have identical keys (564 keys today). Layouts were designed for text that is up to about 30 % longer, because Kannada and Hindi often are. Dates and numbers follow the chosen language.

### 3.6 Design for senior users and accessibility

Body text is 18 px; tap areas are at least 44 px; the main menu never has more than six items; every icon has a word beside it; there are no timers, flashing content or pop-ups; focus is always visible; a "Skip to content" link is the first Tab stop; forms show errors next to the field in plain words; motion is reduced if the user asks for it. Text-size buttons (normal, large, extra large) and a print view for lessons were added in the polish phase. The colour palette (navy and teal) was chosen with calculated contrast ratios, documented at the top of `globals.css`.

---

## 4. Implementation

### 4.1 How the work was organised

The project was built in eight phases over about twelve weeks: planning; foundation; Learning Centre; scenarios and quizzes; progress, achievements and dashboard; admin completion; content, translation and polish; and testing, documentation and demo. Work was divided by feature area so that each member built features from the database to the screen. [Insert the table from TEAM_RESPONSIBILITIES.md with real names and what each person built. Add pull-request counts per member from GitHub Insights.]

### 4.2 Modules

For each module include one screenshot **[Figure]** and two or three sentences.

| # | Module | What it does |
|---|---|---|
| 1 | Landing page | Explains the platform, the three-step path, the topics and the "not a scanner" notice; language switcher and text-size buttons are visible without scrolling. |
| 2 | Registration and login | Register with name, email, password, language and age group; log in and out; reset a password by email; every new account is a learner. |
| 3 | Dashboard | Greeting, overall progress, four summary cards, a "Continue learning" card, progress per topic, recent activity and the latest badge. |
| 4 | Learning Centre | Topics and lessons in order, with level and reading time; structured lessons; Previous/Next; "Reviewed by … on …"; search and filters; mark complete; print view. |
| 5 | Scenarios | One step at a time with two to four choices, channel mock-ups (SMS, WhatsApp, email, call, website) marked "Example only", instant feedback, a summary, saved attempts, replay. |
| 6 | Quizzes | One question at a time with progress and a back button; server-side scoring; a result page with each answer, the correct answer and an explanation; unlimited retakes; no timer. |
| 7 | Progress and achievements | Completion per topic, quiz history, a score chart, and badges that are awarded automatically by rules and shown as earned or locked. |
| 8 | Languages | English, Kannada and Hindi for the whole interface and for all content, with English fallback. |
| 9 | Resource directory | A "Where to report fraud" section on top; filter and search; tap-to-call on phones; external links that open in a new tab; a "last verified" date on every entry. |
| 10 | Admin dashboard | Editors for topics, lessons (with Markdown preview and "Preview as learner"), scenarios, quizzes, resources and badges; a language bar that counts missing translations; the status flow Draft, Waiting for review, Published, Archived; analytics charts; a read-only learner list; a **Content readiness** page. |

### 4.3 Points worth explaining in the viva

- **The publish gate** is enforced three times: in the editor, in the server action and by a database rule. Even a direct database call cannot publish unreviewed content.
- **Quiz scoring on the server.** The quiz page fetches only questions and options; the answer key is fetched on the server when you submit.
- **Saving a quiz or scenario is all-or-nothing.** A database function saves the quiz with all its questions and options in one step, so a failed save never leaves half a quiz.
- **Badges** are rules written as plain, tested functions; awarding the same badge twice is ignored.
- **Admin analytics** come from one database function whose output the tests compare with direct counts.
- **Content readiness.** A pure, unit-tested calculation reads the published content and checks it against the launch targets (6 topics, 12 lessons, 6 scenarios, 6 quizzes, 8 resources), the 80 % translation target and reviewer completeness, and lists what is missing in Kannada or Hindi.
- **Next.js 16 differences.** `middleware.ts` is now `proxy.ts`, and the project's own `AGENTS.md` reminds contributors to read the version-specific documentation in `node_modules` rather than older tutorials.

### 4.4 Size of the code base

The application has about 174 source files (TypeScript and TSX, tests excluded), 6 SQL migrations defining 16 tables, a sample-data file, 10 automated test files and three message files of 564 keys each. [Add your own figures if your college asks for lines of code.]

### 4.5 Difficulties and how they were solved

[Add three to five real stories from your team. Examples that did happen in this project and can be told: wide Kannada and Hindi words and screen-reader-only text made small phones scroll sideways until a layout rule was added; the progress percentage is calculated instead of stored after the team saw that stored numbers can go out of date; the library originally planned for translations was replaced by a short loader after reading the Next.js 16 documentation. Add the ones you remember, in your own words.]

---

## 5. Testing approach

Testing combined automated checks on every change with manual and human testing before the demo.

| Layer | What it proves | How |
|---|---|---|
| Static checks | Strict types, no lint errors, consistent formatting | TypeScript, ESLint, Prettier |
| Interface text | The three languages have the same keys and placeholders | `npm run check:messages` |
| Unit tests | Pure logic is correct: quiz and scenario scoring, badge rules, progress maths, translation fallback, lesson search and filters, Markdown safety, admin validation, content readiness | Vitest, 138 tests |
| Database tests | Migrations run; constraints work; the publish gate holds; Row Level Security blocks what it should; analytics equal direct counts | The SQL runs on a real PostgreSQL engine, 74 tests, of which 33 are "must be refused" security tests |
| Security hygiene | No keys or tokens in the repository, service-role key unused, `.env` ignored, all tables have Row Level Security, safe external links, no raw HTML injection | `npm run check:security` |
| Continuous integration | All of the above run on every pull request | GitHub Actions |
| Accessibility and performance | Lighthouse scores | Lighthouse on the production build |
| Responsive layout | No sideways scrolling | Browser checks at 360, 768, 1024 and 1440 px, in three languages, at normal and largest text size |
| Manual tests | End-to-end behaviour of every Must requirement | 29 documented cases (`docs/TEST_PLAN.md`) |
| Usability test | Real people, including seniors, complete basic tasks | Test sheet in `docs/TEST_PLAN.md` |
| Compatibility | Works across browsers and phones | Browser and device table |

**What was deliberately not done:** load testing (designed for hundreds of users, not thousands), an outside security audit, and formal accessibility testing with disabled users.

---

## 6. Results

Report only what you have evidence for. Section 6.1 is complete. Complete 6.2 to 6.6 after you run the tests, and link each number to its evidence file listed in `docs/EVIDENCE.md`.

### 6.1 Automated results (measured)

| Check | Result |
|---|---|
| Lint, types and formatting | 0 errors, 0 warnings |
| Interface text | 564 keys, identical in English, Kannada and Hindi |
| Unit tests | 138 passed, 0 failed |
| Database tests | 74 passed, 0 failed, including 33 negative security tests |
| Security hygiene | 7 of 7 checks passed |
| Row Level Security | enabled on 16 of 16 tables |
| Lighthouse (mobile settings), Home and Learn in all three languages, **local production build with no data** | Performance 100, Accessibility 100, Best practices 100; Largest Contentful Paint 0.8 s; layout shift 0 |
| Lighthouse accessibility on the public pages and on sample-data versions of every data-driven screen, three languages (Phase 7) | 100 on every page tested |
| Sideways scrolling | None at 360, 768, 1024 and 1440 px in three languages, including at the largest text size |
| Chart code | Loaded only on the Progress and admin pages, not on public pages |

**Limits of these results.** They were measured on a local build, mostly with sample data, because no Supabase project was connected during development. The numbers for the real lesson page and the deployed site, and anything that depends on real content, email delivery or real devices, are in 6.2 to 6.6.

### 6.2 Requirement coverage

Summary from section 2.1. After the manual test run, add: **[X] of 68 Must requirements passed; [Y] failed and were fixed; [Z] Should requirements pass.** Attach the filled test sheet as Appendix A.

### 6.3 Content and translation (from the Content readiness page)

| Item | Published | Target | Met? |
|---|---:|---:|:-:|
| Topics | [ ] | 6 | [ ] |
| Lessons | [ ] | 12 | [ ] |
| Scenarios | [ ] | 6 | [ ] |
| Quizzes (and total questions) | [ ] ([ ]) | 6 (48) | [ ] |
| Resources | [ ] | 8 | [ ] |

| Language | Fully translated items | Share (target 80 %) |
|---|---:|---:|
| English | [ ] | [ ] % |
| Kannada | [ ] | [ ] % |
| Hindi | [ ] | [ ] % |

Published items with a reviewer name and date: **[ ] of [ ]** (target: all). Kannada reviewer: [name]. Hindi reviewer: [name]. Faculty reviewer(s): [name(s)]. **[Figure: screenshot of Admin → Content readiness.]**

### 6.4 Accessibility, performance and compatibility on the live site

[Lighthouse accessibility for Home, Lesson, Quiz, Dashboard and Resources in en/kn/hi (15 values); Lighthouse performance for Home and a real Lesson page on mobile; the filled browser and device table with screenshots; the keyboard-only test result.]

### 6.5 Usability test

[Number of participants, how many seniors, the four tasks (register, find a lesson, finish a quiz, change language), success rate per task (target ≥ 80 %), the three most common problems, the quick fixes applied afterwards. Use first names or numbers only. Mention that participants agreed to take part.]

### 6.6 Security checks on the live site

[Result of the three hand-run checks S1 to S3 in the test plan, with screenshots, and the stability record for the last three days.]

---

## 7. Limitations and future work

### 7.1 Limitations

Being open about limitations is part of good engineering. These are the real ones.

1. **Education only.** The site cannot tell whether a message or link is fraudulent and does not file complaints.
2. **Content ages.** Fraud methods change quickly. Content is a snapshot approved by faculty, and each item shows its review date.
3. **India-focused** helplines, laws and examples.
4. **Effectiveness is not measured.** The system records completions and quiz scores, not whether people behave more safely afterwards.
5. **Translation quality** depends on the reviewers; machine translation is not acceptable without human review. The first Kannada and Hindi drafts were prepared by the team and need a fluent speaker's check.
6. **Quiz and badge integrity.** Scores and badges are saved using the learner's own login, so a technically skilled person could forge their own score by calling the database directly. For a learning tool that is not graded, this was accepted. The quiz answer key is in a table a learner could in theory read; it is not fetched early, but it is not exam-grade secrecy.
7. **Free-tier limits.** Supabase free projects can pause after inactivity and the built-in email sender is limited. The team wakes the project before demos and may switch email confirmation off for live demos.
8. **Not load-tested**, no uptime guarantee.
9. **Basic search** (keyword matching only) and **basic admin tools** (no version history, no audit log, no protection against two admins editing the same item, roles changed in the database).
10. **Analytics are limited:** scenario attempts store the score, not each individual choice. Learner counts on the admin Learners page are accurate up to about 1,000 learners.
11. **Accessibility** was checked with Lighthouse and by manual checks, not by a formal audit with users of assistive technology.
12. **Legal and privacy:** the platform stores names and emails and may be used by people under 18. It has not been reviewed by a legal expert. [State what faculty decided about consent.]
13. **Features not built:** delete own account, Google sign-in, shuffled quiz questions, content export and import, a role-management screen, and preview-as-learner for scenarios and quizzes.
14. **No outside security review.** The security checks in this project test our own repository and database rules.

### 7.2 Future work

- Before-and-after quizzes to measure learning.
- More languages and more categories (for example, new scam types), with a scheduled review date for every item.
- Moving quiz scoring and badge awarding into database functions for stronger integrity.
- Full-text and cross-language search.
- Audit log and version history for content.
- Export and import of content to help translators.
- Partnerships with schools, colleges and senior-citizen groups for content and testing.

---

## 8. Conclusion

CyberShield shows that a small student team can build a useful, accessible and multilingual awareness platform with a modern stack and professional practices: [pull requests and code review, if the team followed them: check GitHub Insights before keeping this], automated checks, database-level security and measured quality targets. Its main strengths are the three-step learning path, language and senior-friendly design, and a review workflow that the database itself enforces. Its main limits are that it teaches rather than protects, that its effect on behaviour is not measured, and that content and translation quality depend on faculty and reviewers. [Add two or three sentences about what the team learned, and finish with the result that you are proudest of once Chapter 6 is complete.]

---

## References

[Format as your college requires. Suggested sources; check the versions you actually used.]

1. Next.js documentation (the version-specific copy shipped in the project's `node_modules/next/dist/docs/`).
2. Supabase documentation: Authentication, Row Level Security.
3. PostgreSQL documentation.
4. W3C, Web Content Accessibility Guidelines (WCAG) 2.1.
5. Google Lighthouse documentation.
6. Tailwind CSS documentation; Recharts documentation; Lucide documentation.
7. [Faculty-approved sources used for lesson content, with the dates they were reviewed.]
8. [Official sources for the helplines and portals listed in the Resource Directory.]

## Appendices

| | Appendix | Where it is |
|---|---|---|
| A | Manual test sheet with results | `docs/TEST_PLAN.md`, filled in |
| B | Requirement status table | `docs/REQUIREMENTS_STATUS.md` |
| C | Usability test sheet and summary | `docs/TEST_PLAN.md` section 3 |
| D | Browser and device table with screenshots | `docs/TEST_PLAN.md` section 4 |
| E | Database design and ER diagram | `DATABASE_DESIGN.md` |
| F | User guide | `docs/USER_GUIDE.md` |
| G | Evidence index (EO-1 to EO-14) | `docs/EVIDENCE.md` |
| H | Team responsibilities and contribution table | `TEAM_RESPONSIBILITIES.md`, GitHub Insights |
