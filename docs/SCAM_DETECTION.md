# Scam detection module

CyberShield now has two checkers next to the lessons, scenarios and quizzes:

- **Message checker** (`/detect/message`) for SMS, WhatsApp, e-mail and other text.
- **Link checker** (`/detect/url`) for web addresses.

Both are public (no login needed). Logging in adds: saving a result, giving feedback, scan history,
scam reports, and statistics on the dashboard.

## What it is, and is not

- It is a **rule-based indicator checker** (Stage 1). It adds up warning signs and shows a score from 0 to 100.
- The score counts warning signs. It is **not the probability** that something is a scam and it is not calibrated.
  A low score never proves that something is safe.
- A website **cannot read the messages on a phone**. People paste the text. Automatic monitoring would need a
  separate phone app or browser extension.
- The server **never opens a submitted link** (that would allow server-side request forgery). The link checker
  reads the text of the address only.
- Machine learning (Stage 2) is **not built**. See "Next steps".

## How the score works

| Score  | Level  | Colour |
| ------ | ------ | ------ |
| 0–29   | Low    | green  |
| 30–59  | Medium | yellow |
| 60–100 | High   | red    |

These thresholds are design choices, not calibrated values. Each warning sign has a fixed weight; the weights
are added (each sign counts once) and capped at 100. The weights are in `src/lib/detection/message-detector.ts`
(`MESSAGE_WEIGHTS`) and `src/lib/detection/url-detector.ts` (`URL_WEIGHTS`).

Message signs: OTP/PIN request (45), bank or card details request (30), prize offer (25), urgency (15),
account/KYC/legal threat (25), payment request (30), remote-access app (35), impersonating an authority (15),
secrecy (15), easy money (30), suspicious link (25), any link (10). Phrases are matched in English, Hindi and Kannada.
A genuine OTP message that says "do not share" is not flagged.

Link signs: dangerous scheme such as `javascript:` (60), no HTTPS (15), credentials in the address (35),
IP address instead of a name (30), punycode (25), look-alike spelling of a known name (25), a known name on a
site that is not its own (35), link shortener (20), risky ending such as `.xyz` (15), many subdomains (15),
many hyphens (10), very long name (10), words like login/verify/KYC (15), unusual port (10),
listed as dangerous by the optional lookup (100).

## Where the code is

| Part | File |
| --- | --- |
| Message rules | `src/lib/detection/message-detector.ts` |
| Link rules | `src/lib/detection/url-detector.ts` |
| Score and level | `src/lib/detection/risk-score.ts` |
| Safety tips | `src/lib/detection/advice.ts` |
| Remove personal data from reports | `src/lib/detection/redact.ts` |
| Rate limit (best effort) | `src/lib/detection/rate-limit.ts` |
| Optional known-dangerous-link lookup | `src/lib/detection/reputation.ts` |
| Server actions | `src/lib/actions/detection.ts` |
| Pages | `src/app/[locale]/(site)/(public)/detect/`, `(learner)/detect/history`, `(learner)/report`, `(admin)/admin/reports` |
| Database | `supabase/migrations/007_scam_detection.sql` |
| Texts (EN, KN, HI) | `messages/*.json`, section `detect` |

## Privacy

- The pasted message or link is analysed and **dropped**. It is never stored or logged.
- If a logged-in person ticks "Save", only this is stored: type, score, level and the warning-sign codes
  (`detection_history`). There is no column that could hold the text; `npm run check:security` checks that.
- A scam report stores the description the person chose to send, after phone numbers, e-mail addresses,
  UPI ids and long numbers are removed. The admin page does not load the reporter's name.
- If `GOOGLE_SAFE_BROWSING_API_KEY` is set on the server, the **text of a checked link is sent to Google** to look
  it up. It is off by default. The key is read only in `reputation.ts` and never reaches the browser.

## Database (migration 007)

New tables `detection_history`, `detection_feedback`, `scam_reports`, all with Row Level Security:
visitors get nothing; a learner reads and writes only their own rows; only an admin reads all reports and changes
their status; a sent report cannot be edited; at most 20 reports and 300 saved scans per person per day;
the function `admin_detection_stats()` returns counts only. `npm run test:db` covers these rules.

Run `007_scam_detection.sql` in the Supabase SQL Editor after 006. Until it is run, the new pages that need
the tables show an error, and the dashboard and admin overview simply leave out the scam-check section.

## Testing and what the numbers mean

`npm test` runs `detection.test.ts` (rules, thresholds, validation, privacy helpers), `detection-i18n.test.ts`
(every warning sign has a sentence in all three languages) and `detection-eval.test.ts`, which prints precision,
recall, false-positive and false-negative rates on labelled samples.

**Read those rates carefully.** The samples in `src/tests/fixtures/detection-samples.ts` were written by the
team, are few (about 78), and were written by people who knew the rules; some weights were adjusted after
seeing results. The rates show that the rules behave as intended, **not** how accurate the checker is on real
messages. A real evaluation needs a larger set collected and labelled by other people.

## Known limits

- Messages in other languages, spelling tricks, images and voice scams are not covered.
- Rules can be evaded by rewording, and can wrongly flag unusual genuine messages.
- The rate limit counts in memory per server copy, so it is a brake, not a quota.
- Kannada and Hindi texts were drafted by the developer and need review by native speakers.

## Next steps (not built)

1. Collect a larger labelled data set with consent and tune the weights and thresholds on it.
2. Stage 2: a TF-IDF + logistic regression model (Python, scikit-learn) served through a small API, compared
   with the rules on the same unseen data. Show the model's score as "model confidence", not as a probability.
3. A shared rate-limit store.
4. A phone app or browser extension if automatic monitoring is wanted.
