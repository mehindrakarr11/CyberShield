# Demo guide

For the final demo and the review sessions. Rehearse the whole thing **twice** (Phase 8 plan).

## 1. Pre-demo checklist (do it the day before and again one hour before)

- [ ] Supabase project is **awake** (free projects pause after a week of no use: open the dashboard and press Restore if needed). Requirement NFR-REL-02.
- [ ] Vercel site opens in all three languages: `/en`, `/kn`, `/hi`.
- [ ] Latest version is deployed from `main` and the CI badge is green.
- [ ] Published content is **real, approved content**, not the seed samples. Open **Admin → Content readiness**: every row should say "Target met" and no item is missing a reviewer.
- [ ] Three accounts work (log in to each once): **Learner** (some progress already, at least one badge), **Fresh learner** (nothing done, to show registration live or the first badge), **Admin**.
- [ ] Email delivery works, or email confirmation is switched off in Supabase for the demo (FR-AUTH-03 allows this). Know which one you chose.
- [ ] Browser: one window, zoom 100 %, text-size set to normal, notifications off, bookmarks bar hidden, the demo accounts' passwords **not** saved on screen.
- [ ] A second device (phone) logged in, for the "works on a phone" moment.
- [ ] **Backup:** screenshots of every step below and a 3-minute screen recording of the full path, saved on the presenting laptop **and** a USB stick. If the internet fails, play the video and say so.
- [ ] Everyone knows who presents which part and who answers which questions.

## 2. Run of show (about 10 minutes)

Say first, in your own words: *"CyberShield is a learning platform. It does not scan links or detect fraud. It teaches people to recognise it and tells them where to report it."*

| Min | Who | Show | Point to make |
|---|---|---|---|
| 0:00 | A | Home page (English) | The problem, who it is for, the three steps, the "not a scanner" notice. |
| 1:00 | A | Switch to ಕನ್ನಡ, then हिन्दी, then back | Same page, new language, address changes. |
| 1:30 | A | Press the large "A" button | Made for senior citizens: big text, big buttons, simple menu (6 items at most). |
| 2:00 | B | Register a fresh learner (or log in as one) | Plain-language errors; no sensitive data asked. |
| 3:00 | B | Learn → topic → lesson; mark complete | Structured lesson, "Reviewed by … on …" line, Previous/Next. |
| 4:00 | B | Scenario: play 2 steps, show feedback and summary | Practise safely; everything is marked "Example only". |
| 5:30 | C | Quiz: answer, go back, submit; open the result | Scored on the server; explanation for every question. |
| 6:30 | C | Dashboard, Progress, Achievements | New badge message; progress as text and numbers. |
| 7:30 | C | Resources → "Where to report fraud" | Verified helplines with last-verified dates. |
| 8:00 | A | Log in as Admin: create or edit a lesson, show the language bar, try to publish without a reviewer (blocked), then add it | Faculty review is enforced by the database, not just the screen. |
| 9:00 | A | Admin → Content readiness and the Overview charts | The team can run the platform without developers; numbers behind the targets. |
| 9:30 | All | Close | Limits: no scanner, content only as good as faculty review; next steps. |

## 3. Questions to expect (and honest answers)

- **Does it detect scam links or messages?** No, on purpose. It is education only.
- **How do you know the content is right?** Nothing is published without a faculty reviewer's name and date; the database refuses it.
- **Who can see my data?** Only you see your progress. Admins see counts, never emails. Learners cannot become admins (database rules, tested).
- **How is it secure?** Row Level Security on all 16 tables, no secret keys in the repository, checked by tests on every change. It has **not** had an outside security review.
- **What about the Kannada and Hindi?** Drafts were prepared by the team and must be checked by a fluent speaker before publishing; say who checked them.
- **What does not work yet?** Preview as learner for scenarios and quizzes; making admins from the screen; export/import; deleting your own account; shuffled quiz questions. All were "Could" or small "Should" items.
- **How many people can use it?** Designed for hundreds on free tiers; not load-tested.

## 4. If something goes wrong

| Problem | Do this |
|---|---|
| Site will not load | Check Vercel and Supabase dashboards. If it is not fixed in 2 minutes, switch to the backup video. |
| Login does not work | Use the second device or the pre-logged-in window. |
| Email does not arrive | Use an already verified account. |
| A page shows an error | Press **Try again**; if it persists say "this is a friendly error page, a technical fault stays hidden from users" and continue on the next step. |
