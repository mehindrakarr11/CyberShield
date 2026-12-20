# Test plan and test sheet

Covers requirement **NFR-TEST-01** (≥ 25 documented manual test cases), **NFR-USE-05** (usability test) and **NFR-RESP-02** (browser table). Nothing in this file has been run on the live site yet: every "Result" cell is empty on purpose. Fill them in during Weeks 11–12 and keep screenshots in the evidence folder (see [EVIDENCE.md](EVIDENCE.md)).

## 1. Before you start

1. The site is deployed (Vercel) and connected to a Supabase project that has migrations 001 to 006 run.
2. Content is loaded. Use real approved content, or the sample content in `supabase/seed.sql` for a first trial run.
3. Three accounts exist. Create them yourself; write the passwords in your own notes, never in this repository:
   - **Learner A** (age group "senior citizen", language Kannada)
   - **Learner B** (age group "student", language English)
   - **Admin**: register an account, then set `role = 'admin'` in the Supabase table editor (README, step 7).
4. Tester name, date, browser and device go in the sheet header (section 5).

How to record a result: write **P** (pass), **F** (fail, add a note and screenshot), or **B** (blocked, say why). For every F, open an issue on GitHub and put its number in the Notes column.

## 2. Manual test cases (29)

| ID | Covers | Steps | Expected result | Result | Notes |
|---|---|---|---|:-:|---|
| M01 | FR-LAND-01 to 08, FR-GEN-01, 02 | Open the home page without logging in. Read it. Open About and Privacy from the footer. | Plain-language explanation; Start Learning, Register and Log in buttons; list of fraud topics, each opens the Learning Centre; three steps (Learn, Practise, Test); a notice that this is educational and not a scanner; language switcher visible without scrolling; no statistics; About and Privacy pages open. | | |
| M02 | FR-AUTH-01, 03, 05, 08 | Register with a new email. First submit the empty form, then a wrong email, then a 3-character password, then valid details. | Each mistake shows a message next to the field in plain words. Valid details create the account and show the "check your email" or logged-in state. The new user is a learner, not an admin. | | |
| M03 | FR-AUTH-02, 08 | Log in with a wrong password, then the right one, then log out. | Wrong password: friendly message (no technical text). Right password: dashboard opens. Log out: back to a public page, learner pages no longer open. | | |
| M04 | FR-AUTH-04 | Choose "Forgot password", enter the email, open the email link, set a new password, log in with it. | Email arrives; new password works; old one does not. | | |
| M05 | FR-AUTH-06 | While logged out, open `/en/dashboard`. Log in. | Redirected to the log-in page; after logging in you land on the dashboard. | | |
| M06 | FR-AUTH-07, FR-ADM-01, NFR-SEC-07 | Logged in as Learner B, open `/en/admin`. | An "access not allowed" page, no admin content. Learner links never show an Admin menu item. | | |
| M07 | FR-LEARN-01 to 03, 05, 06, 07, 08 | Learning Centre: open a topic, then a lesson. Use Previous and Next. | Topics show icon, name, description and lesson count. Lessons are in order with level and minutes. The lesson shows What it is, Warning signs, What to do, Where to report, Key takeaways, and "Reviewed by … on …". Previous and Next work. Only published lessons appear. | | |
| M08 | FR-LEARN-04 | As a visitor open a lesson; then as Learner B press "Mark lesson complete". | Visitor sees a friendly prompt to log in. Learner sees the lesson marked complete and it counts on the dashboard. | | |
| M09 | FR-LEARN-09, 10 | In the Learning Centre search for a word from a lesson title; then filter by audience and level. | Matching lessons only; clear message when nothing matches; filters can be cleared. | | |
| M10 | FR-DASH-01 to 06 | Open the dashboard after finishing at least one lesson. | Greeting with your name, overall percentage, four summary cards, "Continue learning" pointing to the next unfinished lesson, progress per topic, recent activity, latest badge. | | |
| M11 | FR-SCEN-01 to 09 | Play a scenario to the end, then replay it. Press "Back to scenarios" in the middle. | One step at a time with 2 to 4 choices, the mock-up is labelled "Example only", feedback after each choice, a summary ("3 of 4"), link to the related lesson, no timer, no clickable fake links. The attempt is saved. | | |
| M12 | FR-QUIZ-01 to 06, 09 | Take a quiz: go back and change an answer, then submit. Take it again. | "Question 3 of 8" style progress, back button, no timer. Result shows score, percentage, pass or fail, each answer, the correct answer and an explanation. Both attempts are saved. | | |
| M13 | FR-PROG-01 to 03, 07, FR-QUIZ-07 | Open Progress after two quiz attempts. | Overall and per-topic completion shown as text and bars; quiz history table with date, score, pass or fail; best and latest score; score chart (the history table below it shows the same numbers as text). | | |
| M14 | FR-PROG-04 to 06 | Earn your first badge (finish a lesson). Open Achievements. | A short "new badge" message appears; earned badges are highlighted, locked ones say how to earn them. | | |
| M15 | FR-RES-01 to 06 | Open Resources. Search by name, filter by type. Open an external link. On a phone, tap a phone number. | "Where to report fraud" is at the top. Each resource shows type, description, phone and/or website and a "last verified" date. External links open in a new tab with a note. Phone numbers call. | | |
| M16 | FR-ADM-02, 06, 11 | As Admin create a topic, a resource and edit a badge. Archive the resource. | Each saves with a confirmation. Archived items disappear from the public site but stay in the admin list and can be restored to draft. | | |
| M17 | FR-ADM-03, 09, 10, FR-LANG-07 | As Admin create a lesson: leave required fields empty, then fill English, then Kannada and Hindi. Use "Preview as learner". | Validation messages in plain words. The language bar shows how many fields each language still needs. Preview looks like the learner page. Markdown renders (no raw HTML). | | |
| M18 | FR-ADM-04, 05, 09 | As Admin create a quiz where no option is marked correct; then correct it. Create a scenario step with no safe choice; then correct it. | Both mistakes are blocked with a clear message. Corrected versions save. | | |
| M19 | FR-ADM-07, 08 | Try to publish a lesson with an empty reviewer name. Then add name and date and publish. Archive a lesson that a learner has completed. | Publishing without reviewer details is refused (editor message). With details it publishes. The completed lesson can be archived; it cannot be permanently deleted. | | |
| M20 | FR-LANG-01 to 06, 08, FR-AUTH-09 | On several pages switch between English, ಕನ್ನಡ and हिन्दी. Open a lesson that has no Kannada text. | Same page, new language, address starts `/kn` or `/hi`. Menus, buttons and messages are translated. Missing content shows in English with a notice. Dates and numbers follow the language. A logged-in learner's saved language is used. | | |
| M21 | FR-AUTH-10 | On Profile change name, language, age group; then change password. | Changes save; the new language applies. | | |
| M22 | FR-ADM-12, 13, NFR-PRIV-03 | As Admin open Learners and the Admin overview. | Learner list shows name, language, age group, join date and counts, **no emails**. Overview shows learners, sign-ups per week, completions per topic, average quiz scores, most-missed questions. | | |
| M23 | FR-LEARN-11 | Open a lesson and press "Print this lesson" (print preview). | Menus, footer and buttons are hidden; the text is black on white; nothing is cut off. | | |
| M24 | FR-LEARN-05, FR-RES-07 | Leave one lesson as draft and one resource as draft. Check the public pages as a visitor and as Learner B. | Neither appears anywhere, also not when opening their address directly. | | |
| M25 | FR-GEN-03, 04, FR-AUTH-13, NFR-REL-01, FR-SCEN-08 | Open `/en/does-not-exist`. Turn off Wi-Fi and press a save button. Look through all forms and scenarios. | A friendly 404 with a Home button. A friendly error (no stack trace). No form asks for bank details, card numbers, OTPs or ID numbers; scenarios contain no real numbers, links or brands. | | |
| M26 | FR-LANG-06, NFR-I18N-02 | Open Home, a lesson and a quiz in Kannada and Hindi on a phone and a laptop. | All letters display (no empty boxes), nothing overlaps or is cut off even though the text is longer. | | |
| M27 | NFR-ACC-01, 03 | Using only the keyboard (Tab, Shift+Tab, Enter, Space) do this: skip to content, change language, open a lesson, finish a quiz. | A "Skip to content" link appears on the first Tab. Focus is always visible. Every control can be reached and used. No keyboard trap. | | |
| M28 | NFR-ACC-05, NFR-USE-01 | Press the large and extra-large "A". Reload. Go to another page. | Text grows everywhere, stays that size after reload and on other pages, nothing is cut off. | | |
| M29 | NFR-RESP-01 | In the browser's responsive mode open Home, Learn, a lesson, a quiz, Dashboard at 360, 768, 1024 and 1440 px wide. | No sideways scrolling and no overlapping at any width. | | |

**Negative security checks (NFR-SEC-04, NFR-SEC-07).** These are already covered by 33 automated database tests that must be refused (`npm run test:db`). Run these three by hand on the live site as well, and record the result in your evidence folder:

| ID | Steps | Expected | Result |
|---|---|---|:-:|
| S1 | Logged in as Learner B, open `/en/admin/lessons` and `/en/admin/readiness`. | "Access not allowed" page. | |
| S2 | In the Supabase table editor (or SQL editor "run as" Learner B), try to set Learner B's own `role` to `admin`. | Refused by the database rule. | |
| S3 | Log in as Learner A and as Learner B on two browsers. Check that A's Progress page never shows B's attempts. | Each learner sees only their own data. | |

## 3. Usability test (NFR-USE-05, EO-8)

Ask **at least 5 people, at least 2 of them senior citizens**. Do not help them. Read the tasks aloud one at a time. Time is only for your notes; never rush the person.

Say: "We are testing the website, not you. If something is hard, that is our mistake."

| Task | What the person is asked to do |
|---|---|
| T1 | Create an account. |
| T2 | Find a lesson about fake bank calls or OTP and read to the end. |
| T3 | Finish a quiz. |
| T4 | Change the website language to Kannada or Hindi. |

Record one row per person and task: **S** = succeeded alone, **H** = succeeded with a hint, **F** = failed.

| Person | Age group | Task | S / H / F | Minutes | What went wrong or what they said |
|---|---|---|:-:|:-:|---|
| P1 | | T1 | | | |
| | | T2 | | | |
| | | T3 | | | |
| | | T4 | | | |
| P2 | | T1 … T4 (one row each) | | | |
| P3 | | | | | |
| P4 | | | | | |
| P5 | | | | | |

**Summary to write afterwards:** success rate per task (people with **S** ÷ people tested; the target is 80 % or more), the three most common problems, and the quick fixes applied. Get each person's permission before taking notes; write first names or numbers only, never contact details.

## 4. Browser and device table (NFR-RESP-02, EO-7)

Open Home, a lesson, a quiz and the dashboard in each row. Mark OK, or write the problem. Attach a screenshot per row to the evidence folder.

| Browser / device | Version | Home | Lesson | Quiz | Dashboard | Kannada and Hindi letters OK | Tester |
|---|---|:-:|:-:|:-:|:-:|:-:|---|
| Chrome (laptop) | | | | | | | |
| Edge (laptop) | | | | | | | |
| Firefox (laptop) | | | | | | | |
| Safari (Mac) | | | | | | | |
| Android Chrome (phone) | | | | | | | |
| iPhone Safari | | | | | | | |

## 5. Test run header (copy for every run)

Date: ________  Tester: ________  Site address: ________  Browser and device: ________  Build or commit: ________
