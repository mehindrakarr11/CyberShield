# CIE preparation: likely questions and answers

For the internal evaluation of the mini project. The headings match the slides in the "CyberShield internals preparation (CIE)" deck. Answers are short on purpose: say them in your own words, and only claim what you can show.

**Rules for answering**

1. If you do not know, say "I will check and tell you", never guess.
2. Everyone should be able to answer every question; the examiner may ask any member.
3. Where an answer says **[fill in]**, it depends on something only your team knows.

---

## 1. Introduction

**What is CyberShield?** An educational website that teaches people to recognise and respond to digital fraud, through lessons, scenarios and quizzes, in English, Kannada and Hindi.

**Who is it for?** Students, adults and senior citizens. The design is made especially easy for senior citizens: large text, simple menu, plain language, no timers.

**Does it detect scams or scan links?** No, on purpose. It only teaches. It also shows where to report fraud.

## 2. Problem Statement

**What problem are you solving?** Many people, especially senior citizens and first-time smartphone users, do not know the warning signs of digital fraud. Good advice exists, but it is scattered, text-heavy and rarely practised, and many people are more comfortable in Kannada or Hindi.

**Do you have statistics?** Only if faculty approve the source. We do not show numbers we cannot cite. **[Add one cited fact if you have one.]**

**Why a website and not an app?** A website works on any phone or computer with no installation, and one codebase serves everyone.

## 3. Objectives

**State your objectives.** Teach through Learn, Practise, Test; offer three languages; make it easy for seniors; publish only faculty-reviewed content; let the team manage content without a developer; show progress and badges; point to official reporting places; protect data.

**How do you know each objective is met?** Each has a check: the three-step path and languages by the requirement tests, usability by the usability test, review by the database rule, security by Row Level Security tests. See the Results slide and `docs/REQUIREMENTS_STATUS.md`.

**Which objective was hardest?** **[Choose one and explain; for example translations that must be checked by a fluent speaker.]**

## 4. Literature Survey

**Which papers or reports did you study?** **[List the 4 or 5 on your slide, with author and year.]**

**What did you learn from them?** **[One finding from each, and how it shaped a feature, for example scenario-based practice, plain language, or accessibility.]**

**What gap does your project fill?** A single place that combines structured lessons, safe practice, quizzes, three languages and a reviewed-content trail, designed for seniors.

## 5. Existing System

**What exists today?** Articles, posters, videos and advisories from many sources. **[Name the 2 or 3 you actually reviewed.]**

**What are their limitations?** Typically they are one-way reading, there is no practice, no progress feedback, often one language, and the source or date is not always clear.

**What do you do differently?** Practice scenarios with instant feedback, quizzes with explanations, progress and badges, three languages, and a reviewer name and date on every item.

## 6. Proposed System

**What are the modules?** Landing page, registration and login, dashboard, Learning Centre, scenarios, quizzes, progress and achievements, three-language support, resource directory, admin dashboard.

**Who are the users?** Visitors (read lessons and resources), learners (everything including progress), admins (manage content, see analytics).

**What is not included?** Scanning, detection and security testing; and we never ask for bank details, card numbers, OTPs or ID numbers.

**How is content kept trustworthy?** Status flow Draft, Waiting for review, Published, Archived. Publishing needs a reviewer name and date; the database refuses otherwise.

## 7. Software and Hardware Requirements

**Which technologies did you use and why?** Next.js and React for the site and server code in one project; TypeScript to catch mistakes early; Tailwind CSS for consistent styling; Supabase for login and a PostgreSQL database; Recharts for charts; Vercel and GitHub for hosting and teamwork.

**Why no separate backend?** Fewer parts to build, host and debug. The server code runs inside Next.js, and the database rules (Row Level Security) do the real protection.

**What do users need?** Any phone, tablet or computer with a current browser and internet. The layout works from 360 px phones to large monitors.

**What is your development machine?** **[Fill in CPU, RAM, OS.]**

## 8. System Design / Architecture Diagram

**Explain the architecture.** The browser talks to the Next.js application on Vercel. It reads data and runs Server Actions that save progress, score quizzes and handle admin edits. It talks to Supabase (login and PostgreSQL) as the signed-in user, so database rules decide what each person may do.

**How many tables and what are they?** 16: profiles; ten content tables (categories, lessons, scenarios, scenario steps, scenario choices, quizzes, quiz questions, quiz options, resources, badges); five activity tables (lesson progress, scenario attempts, quiz attempts, quiz attempt answers, user badges).

**How do you store three languages?** Each translatable text is stored as JSON with one text per language in the same row, for example English, Kannada and Hindi. English is required; if a translation is missing, the English text shows with a notice.

**Why JSON and not a translation table?** One row per lesson or question keeps queries and admin forms simple. The trade-off is that the database cannot force every language to exist, so the application checks it.

## 9. Methodology

**Which development model did you follow?** Phased, incremental delivery in eight phases (planning, foundation, Learning Centre, scenarios and quizzes, progress, admin, content and polish, testing and documentation). Each phase ended with something that runs and can be checked.

**How did you divide the work?** By feature area, so each student builds features from the database to the screen. **[State who built what.]**

**How did you prioritise?** MoSCoW: Must, Should, Could. All 68 Must requirements are built; 20 of 21 Should are built.

**How did you control quality?** Automatic checks on every change (lint, types, formatting, message keys, security check, unit tests, database tests, build) through GitHub Actions.

## 10. Implementation

**How does the quiz stay honest?** The browser gets only the questions and options. When you submit, the server loads the answer key, scores and saves the result. The browser never receives the answers early.

**How do you stop unreviewed content going live?** Three times: in the editor, in the server action and by a database rule that refuses to publish without reviewer name and date.

**How is the site accessible for seniors?** 18 px base text, text-size buttons, at least 44 px tap areas, six menu items at most, plain language, no timers or flashing, visible keyboard focus, a skip link, icons always with words.

**How do badges work?** Simple rules checked after progress changes (for example first lesson, perfect quiz score). Awarding the same badge twice is ignored.

**What is the hardest part you built?** **[Choose one: for example saving a whole quiz in one step, the three-language editor, or the readiness report.]**

## 11. Program / Coding

**Explain the scoring function.** For each question it finds the learner's choice and checks it against the correct option, counts the correct ones, converts to a percentage and compares with the pass mark (60 % by default). It is a pure function with no database, so it is easy to test.

**Explain the publish constraint.** A database CHECK rule says: either the status is not "published", or both reviewer name and review date are present. Any attempt to publish without them fails.

**Explain the Row Level Security policy.** Visitors and learners may read only lessons whose status is "published". Only an admin (checked by a function) may create, change or archive lessons. All 16 tables have such rules.

**Which tests cover this?** 138 unit tests (including scoring) and 74 database tests that run the SQL on a real PostgreSQL engine, 33 of them checking that forbidden actions are refused.

## 12. Output

**Show the main screens.** Home page in three languages; lessons; a scenario step with feedback; a quiz result; dashboard and progress; achievements; resources with "Where to report fraud"; the admin editor and Content readiness. **[Add live screenshots for the data screens.]**

**What happens if a translation is missing?** The page shows in English with a small notice naming the language.

**What do admins see about learners?** Counts and names only. Never emails or passwords.

## 13. Results

**How did you test?** Automated: 138 unit tests and 74 database tests pass. Accessibility, performance and best-practices scores were 100 on Home and Learn in all three languages, measured on a local build. No sideways scrolling from 360 to 1440 px. Manual: 29 documented test cases. **[Say how many passed.]**

**What are the limitations?** Not load-tested; no outside security audit; Kannada and Hindi need a fluent reviewer; effect on behaviour is not measured; some Could features are not built (delete account, Google sign-in, quiz shuffle, content export, role screen).

**What would you do next?** Before-and-after quizzes to measure learning; more languages and topics; stronger scoring checks in the database; export of content for translators.

**Has it been tested with real users?** **[State honestly: number of users, how many seniors, success rate; or say the usability test is planned.]**

---

## Hard questions (answer calmly)

- **"Is this secure?"** It uses Row Level Security on every table, no secret keys in the code, server-side validation, and 33 tests of forbidden actions. It has not had an outside security review.
- **"Could someone fake a quiz score?"** A technically skilled learner could in theory call the database with their own login to save a false score. For a non-graded learning tool we accepted this; moving scoring into a database function is a future improvement.
- **"Who wrote the Kannada and Hindi?"** **[Say honestly. First drafts were prepared by the team and must be checked by a fluent speaker; name the reviewer.]**
- **"What did you not finish?"** Delete account, Google sign-in, quiz shuffle, content export and import, role-management screen, preview-as-learner for scenarios and quizzes.
- **"What did each of you do?"** **[Each member prepares a 30-second answer.]**
