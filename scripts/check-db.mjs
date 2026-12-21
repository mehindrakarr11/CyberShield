// Runs the SQL migrations and seed in a throw-away in-memory PostgreSQL (PGlite) and checks
// the security rules. No Supabase account needed. Run: npm run test:db
//
// What it proves (evidence for NFR-SEC-01 / NFR-SEC-04 and engineering outcome EO-4):
//  - the SQL files run without errors, in order
//  - every table has Row Level Security switched on
//  - sign-up creates a learner profile (and ignores a "role: admin" sent by the form)
//  - nothing can be published without a reviewer; a question cannot have two correct options
//  - visitors, learners and admins can do only what DATABASE_DESIGN.md says
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase");
const db = new PGlite();

// Minimal stand-ins for what Supabase provides: roles, auth.users and auth.uid().
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);

for (const file of [
  "001_tables",
  "002_functions_triggers",
  "003_rls_policies",
  "004_indexes",
  "005_admin_save_functions",
  "006_admin_analytics",
  "007_scam_detection",
]) {
  await db.exec(readFileSync(join(root, "migrations", `${file}.sql`), "utf8"));
}
await db.exec(readFileSync(join(root, "seed.sql"), "utf8"));

let passed = 0;
let failed = 0;
const ok = (label) => {
  passed++;
  console.log(`  PASS  ${label}`);
};
const bad = (label, why) => {
  failed++;
  console.error(`  FAIL  ${label}  (${why})`);
};
const rows = async (sql) => (await db.query(sql)).rows;

async function mustBlock(label, sql) {
  try {
    await db.exec(sql);
    bad(label, "was allowed");
  } catch {
    ok(label);
  }
}
async function mustEqual(label, sql, expected) {
  const got = JSON.stringify(await rows(sql));
  if (got === JSON.stringify(expected)) ok(label);
  else bad(label, `got ${got}`);
}
const asUser = (id) =>
  db.exec(
    `select set_config('request.jwt.claim.sub','${id ?? ""}',false); set role ${id ? "authenticated" : "anon"}`,
  );
const asEditor = () => db.exec(`reset role; select set_config('request.jwt.claim.sub','',false)`); // SQL Editor = the team

const ASHA = "aaaaaaaa-0000-0000-0000-00000000000a";
const RAVI = "bbbbbbbb-0000-0000-0000-00000000000b";

console.log("Structure");
await mustEqual(
  "every table has RLS enabled",
  `select tablename from pg_tables where schemaname='public' and not rowsecurity`,
  [],
);
await mustEqual(
  "19 application tables exist",
  `select count(*)::int as n from pg_tables where schemaname='public'`,
  [{ n: 19 }],
);

console.log("Sign-up trigger");
await db.exec(`insert into auth.users (id, raw_user_meta_data) values
  ('${ASHA}','{"full_name":"Asha","preferred_language":"kn","age_group":"senior","role":"admin"}'),
  ('${RAVI}','{"full_name":"Ravi","preferred_language":"zz"}')`);
await mustEqual(
  "new users are learners even if the form sends role=admin",
  `select full_name, role, preferred_language from public.profiles order by full_name`,
  [
    { full_name: "Asha", role: "learner", preferred_language: "kn" },
    { full_name: "Ravi", role: "learner", preferred_language: "en" },
  ],
);

console.log("Content rules");
await mustBlock(
  "cannot publish a lesson without reviewer name and date",
  `update public.lessons set status='published', reviewed_by=null where slug='fake-collect-request'`,
);
await mustBlock(
  "a question cannot have two correct options",
  `insert into public.quiz_options (question_id, option_text, is_correct) values ('f1000000-0000-0000-0000-000000000002','{"en":"x"}',true)`,
);
await mustBlock(
  "translatable text must include English",
  `insert into public.categories (slug,name,description) values ('bad','{"kn":"x"}','{"en":"d"}')`,
);
await mustBlock(
  "a resource website must use https",
  `insert into public.resources (type,name,description,website_url) values ('guide','{"en":"a"}','{"en":"b"}','http://example.org')`,
);

console.log("Visitor (not logged in)");
await asUser(null);
await mustEqual(
  "visitor reads published lessons",
  `select count(*)::int as n from public.lessons`,
  [{ n: 2 }],
);
await mustBlock("visitor cannot read scenarios", `select * from public.scenarios`);
await mustBlock("visitor cannot read profiles", `select * from public.profiles`);
await mustBlock(
  "visitor cannot write",
  `insert into public.categories (slug,name,description) values ('x','{"en":"n"}','{"en":"d"}')`,
);

console.log("Learner");
await asUser(RAVI);
await mustEqual("learner sees only their own profile", `select full_name from public.profiles`, [
  { full_name: "Ravi" },
]);
await mustEqual(
  "learner reads published scenarios",
  `select count(*)::int as n from public.scenarios`,
  [{ n: 1 }],
);
await mustBlock(
  "learner cannot make themselves admin",
  `update public.profiles set role='admin' where id='${RAVI}'`,
);
await mustBlock(
  "learner cannot create lessons",
  `insert into public.lessons (category_id,slug,title,summary,body) values ('c0000000-0000-0000-0000-000000000001','x','{"en":"t"}','{"en":"s"}','{"en":"b"}')`,
);
await mustBlock(
  "learner cannot record progress for someone else",
  `insert into public.lesson_progress (user_id, lesson_id) values ('${ASHA}','d0000000-0000-0000-0000-000000000001')`,
);
await db.exec(
  `insert into public.lesson_progress (user_id, lesson_id, completed_at) values ('${RAVI}','d0000000-0000-0000-0000-000000000001', now())`,
);
await mustEqual(
  "learner can record their own progress",
  `select count(*)::int as n from public.lesson_progress`,
  [{ n: 1 }],
);
// Phase 4: scenario and quiz attempts
await mustBlock(
  "learner cannot save a quiz attempt for someone else",
  `insert into public.quiz_attempts (user_id, quiz_id, score, total_questions, percentage, passed) values ('${ASHA}','f0000000-0000-0000-0000-000000000001',3,3,100,true)`,
);
await mustBlock(
  "learner cannot save a scenario attempt for someone else",
  `insert into public.scenario_attempts (user_id, scenario_id, safe_choices, total_steps) values ('${ASHA}','e0000000-0000-0000-0000-000000000001',3,3)`,
);
await mustBlock(
  "a quiz score cannot be higher than the number of questions",
  `insert into public.quiz_attempts (user_id, quiz_id, score, total_questions, percentage, passed) values ('${RAVI}','f0000000-0000-0000-0000-000000000001',4,3,100,true)`,
);
await db.exec(
  `insert into public.quiz_attempts (id, user_id, quiz_id, score, total_questions, percentage, passed) values ('a0000000-0000-0000-0000-000000000001','${RAVI}','f0000000-0000-0000-0000-000000000001',2,3,67,true)`,
);
await mustBlock(
  "learner cannot add answers to someone else's attempt",
  `insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
   select 'a0000000-0000-0000-0000-000000000099', question_id, id, false from public.quiz_options limit 1`,
);
await db.exec(
  `insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
   select 'a0000000-0000-0000-0000-000000000001', question_id, id, is_correct from public.quiz_options where is_correct limit 1`,
);
await mustEqual(
  "learner can save and read their own quiz attempt and answers",
  `select (select count(*)::int from public.quiz_attempts) as attempts, (select count(*)::int from public.quiz_attempt_answers) as answers`,
  [{ attempts: 1, answers: 1 }],
);
// With RLS a forbidden UPDATE changes zero rows instead of raising an error.
const edited = await rows(
  `update public.quiz_attempts set score = 3 where id = 'a0000000-0000-0000-0000-000000000001' returning id`,
);
if (edited.length === 0) ok("saved attempts cannot be changed (0 rows updated)");
else bad("saved attempts cannot be changed", `${edited.length} rows updated`);

// Phase 4b: admin save functions are closed to learners
await mustBlock(
  "learner cannot call save_quiz",
  `select public.save_quiz('{"category_id":"c0000000-0000-0000-0000-000000000001","slug":"x","title":{"en":"t"},"pass_percentage":60,"status":"draft","questions":[]}'::jsonb)`,
);
await mustBlock(
  "learner cannot call save_scenario",
  `select public.save_scenario('{"category_id":"c0000000-0000-0000-0000-000000000001","slug":"x","title":{"en":"t"},"intro":{"en":"i"},"status":"draft","steps":[]}'::jsonb)`,
);
// Phase 5: badges are awarded once and only to yourself
await mustBlock(
  "learner cannot award a badge to someone else",
  `insert into public.user_badges (user_id, badge_id) select '${ASHA}', id from public.badges limit 1`,
);
await db.exec(
  `insert into public.user_badges (user_id, badge_id) select '${RAVI}', id from public.badges where code='first_lesson'`,
);
const second = await rows(
  `insert into public.user_badges (user_id, badge_id) select '${RAVI}', id from public.badges where code='first_lesson' on conflict (user_id, badge_id) do nothing returning id`,
);
if (second.length === 0) ok("awarding the same badge twice is ignored (0 new rows returned)");
else bad("awarding the same badge twice is ignored", `${second.length} rows inserted`);
await mustEqual(
  "learner has exactly one copy of the badge",
  `select count(*)::int as n from public.user_badges`,
  [{ n: 1 }],
);
await mustBlock(
  "a plain duplicate award is refused by the database",
  `insert into public.user_badges (user_id, badge_id) select '${RAVI}', id from public.badges where code='first_lesson'`,
);
await mustBlock(
  "learner cannot create a badge",
  `insert into public.badges (code, name, description, rule_type) values ('cheat','{"en":"x"}','{"en":"y"}','lessons_completed')`,
);

// With RLS a forbidden DELETE does not raise an error: it simply matches zero rows.
const deleted = await rows(`delete from public.lessons returning id`);
if (deleted.length === 0) ok("learner cannot delete content (0 rows deleted)");
else bad("learner cannot delete content", `${deleted.length} rows deleted`);

console.log("Admin");
await asEditor();
await db.exec(`update public.profiles set role='admin' where id='${ASHA}'`);
await mustEqual(
  "the SQL editor can promote the first admin",
  `select role from public.profiles where id='${ASHA}'`,
  [{ role: "admin" }],
);
await asUser(ASHA);
await mustEqual("admin reads all profiles", `select count(*)::int as n from public.profiles`, [
  { n: 2 },
]);
await mustEqual(
  "admin reads all learner progress",
  `select count(*)::int as n from public.lesson_progress`,
  [{ n: 1 }],
);
await db.exec(
  `insert into public.categories (slug,name,description) values ('admin-made','{"en":"n"}','{"en":"d"}')`,
);
ok("admin can create content");
await asEditor();

console.log("Admin save functions (quizzes and scenarios)");
await asUser(ASHA);
const CAT = "c0000000-0000-0000-0000-000000000001";
const quizPayload = (over = {}) =>
  JSON.stringify({
    category_id: CAT,
    slug: "admin-quiz",
    title: { en: "Admin quiz", kn: "ಕ್ವಿಜ್" },
    description: null,
    pass_percentage: 60,
    status: "draft",
    questions: [
      {
        id: "11111111-0000-0000-0000-000000000001",
        question_text: { en: "Q1?" },
        explanation: { en: "Because." },
        options: [
          {
            id: "21111111-0000-0000-0000-000000000001",
            option_text: { en: "A" },
            is_correct: true,
          },
          {
            id: "21111111-0000-0000-0000-000000000002",
            option_text: { en: "B" },
            is_correct: false,
          },
        ],
      },
    ],
    ...over,
  });
const saveQuiz = (payload) =>
  `select public.save_quiz('${payload.replaceAll("'", "''")}'::jsonb) as id`;

const created = await rows(saveQuiz(quizPayload()));
const NEWQ = created[0].id;
await mustEqual(
  "admin can create a quiz with questions and options in one call",
  `select (select count(*)::int from public.quiz_questions where quiz_id='${NEWQ}') as q,
          (select count(*)::int from public.quiz_options o join public.quiz_questions qq on qq.id=o.question_id where qq.quiz_id='${NEWQ}') as o`,
  [{ q: 1, o: 2 }],
);
await rows(
  saveQuiz(
    quizPayload({
      id: NEWQ,
      title: { en: "Renamed" },
      questions: [
        {
          id: "11111111-0000-0000-0000-000000000001",
          question_text: { en: "Q1?" },
          explanation: { en: "Because." },
          options: [
            {
              id: "21111111-0000-0000-0000-000000000001",
              option_text: { en: "A" },
              is_correct: false,
            },
            {
              id: "21111111-0000-0000-0000-000000000002",
              option_text: { en: "B" },
              is_correct: true,
            },
          ],
        },
      ],
    }),
  ),
);
await mustEqual(
  "saving again edits in place and can move the correct option",
  `select o.option_text->>'en' as t from public.quiz_options o where o.question_id='11111111-0000-0000-0000-000000000001' and o.is_correct`,
  [{ t: "B" }],
);
await mustBlock(
  "a failed save changes nothing (publishing without a reviewer is refused)",
  saveQuiz(quizPayload({ id: NEWQ, title: { en: "SHOULD NOT STICK" }, status: "published" })),
);
await mustEqual(
  "...and the quiz title is still the old one",
  `select title->>'en' as t from public.quizzes where id='${NEWQ}'`,
  [{ t: "Renamed" }],
);
await mustBlock("two quizzes cannot share a slug", saveQuiz(quizPayload({ slug: "otp-basics" })));
await mustBlock(
  "a quiz question cannot be taken over by another quiz",
  saveQuiz(
    quizPayload({
      slug: "thief",
      questions: [
        {
          id: "f1000000-0000-0000-0000-000000000001",
          question_text: { en: "stolen" },
          explanation: { en: "x" },
          options: [
            {
              id: "21111111-0000-0000-0000-000000000009",
              option_text: { en: "A" },
              is_correct: true,
            },
          ],
        },
      ],
    }),
  ),
);
// a learner answers the new quiz, then the admin tries to remove that question
await asEditor();
await db.exec(
  `update public.quizzes set status='published', reviewed_by='Test', reviewed_on=current_date where id='${NEWQ}';
   insert into public.quiz_attempts (id, user_id, quiz_id, score, total_questions, percentage, passed)
     values ('a0000000-0000-0000-0000-000000000002','${RAVI}','${NEWQ}',1,1,100,true);
   insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
     values ('a0000000-0000-0000-0000-000000000002','11111111-0000-0000-0000-000000000001','21111111-0000-0000-0000-000000000002',true);`,
);
await asUser(ASHA);
await mustBlock(
  "a question that learners have answered cannot be removed",
  saveQuiz(quizPayload({ id: NEWQ, title: { en: "Renamed" }, questions: [] })),
);
await mustEqual(
  "...and nothing was lost",
  `select count(*)::int as n from public.quiz_questions where quiz_id='${NEWQ}'`,
  [{ n: 1 }],
);

const scenarioPayload = (over = {}) =>
  JSON.stringify({
    category_id: CAT,
    slug: "admin-scenario",
    title: { en: "Admin scenario" },
    intro: { en: "Intro" },
    difficulty: "beginner",
    estimated_minutes: 3,
    status: "draft",
    steps: [
      {
        channel: "sms",
        sender_label: { en: "EX-BANK" },
        situation: { en: "Update now" },
        choices: [
          { choice_text: { en: "Tap" }, feedback: { en: "No" }, is_safe: false },
          { choice_text: { en: "Ignore" }, feedback: { en: "Yes" }, is_safe: true },
        ],
      },
      {
        channel: "call",
        situation: { en: "Caller asks for OTP" },
        choices: [
          { choice_text: { en: "Give" }, feedback: { en: "No" }, is_safe: false },
          { choice_text: { en: "Hang up" }, feedback: { en: "Yes" }, is_safe: true },
        ],
      },
    ],
    ...over,
  });
const saveScenario = (payload) =>
  `select public.save_scenario('${payload.replaceAll("'", "''")}'::jsonb) as id`;
const sc = await rows(saveScenario(scenarioPayload()));
const NEWS = sc[0].id;
await mustEqual(
  "admin can create a scenario with steps and choices in one call",
  `select (select count(*)::int from public.scenario_steps where scenario_id='${NEWS}') as steps,
          (select count(*)::int from public.scenario_choices c join public.scenario_steps st on st.id=c.step_id where st.scenario_id='${NEWS}') as choices`,
  [{ steps: 2, choices: 4 }],
);
await rows(
  saveScenario(scenarioPayload({ id: NEWS, steps: [JSON.parse(scenarioPayload()).steps[0]] })),
);
await mustEqual(
  "saving a scenario again replaces its steps",
  `select count(*)::int as n from public.scenario_steps where scenario_id='${NEWS}'`,
  [{ n: 1 }],
);
await mustBlock(
  "a scenario cannot be published without a reviewer",
  saveScenario(scenarioPayload({ id: NEWS, status: "published" })),
);
await asEditor();

console.log("Topics, lessons, resources, badges and archiving");
await asEditor();
const LESSON = "f2000000-0000-0000-0000-000000000001";
await db.exec(
  `insert into public.lessons (id, category_id, slug, title, summary, body, status, reviewed_by, reviewed_on)
     values ('${LESSON}','${CAT}','archive-me','{"en":"t"}','{"en":"s"}','{"en":"b"}','published','Dr Rao',current_date);
   insert into public.lesson_progress (user_id, lesson_id, completed_at) values ('${RAVI}','${LESSON}', now());`,
);
await asUser(RAVI);
await db.exec(`update public.lessons set status='archived' where id='${LESSON}'`);
await mustEqual(
  "a learner cannot archive a lesson (the update changes 0 rows)",
  `select status from public.lessons where id='${LESSON}'`,
  [{ status: "published" }],
);
await db.exec(`update public.badges set is_active=false`);
await mustEqual(
  "a learner cannot hide a badge",
  `select count(*)::int as n from public.badges where not is_active`,
  [{ n: 0 }],
);
await asUser(ASHA);
await db.exec(`update public.lessons set status='archived' where id='${LESSON}'`);
await mustEqual(
  "an admin can archive a lesson",
  `select status from public.lessons where id='${LESSON}'`,
  [{ status: "archived" }],
);
await mustEqual(
  "...and the learner's progress on it is kept",
  `select count(*)::int as n from public.lesson_progress where lesson_id='${LESSON}'`,
  [{ n: 1 }],
);
await mustBlock(
  "a lesson that learners have worked on cannot be deleted (archive it instead)",
  `delete from public.lessons where id='${LESSON}'`,
);
await db.exec(`update public.lessons set status='draft' where id='${LESSON}'`);
ok("an archived lesson can be restored as a draft");
await mustBlock(
  "a restored draft still cannot be published without a reviewer",
  `update public.lessons set status='published', reviewed_by=null where id='${LESSON}'`,
);
await mustBlock(
  "a resource cannot be published without reviewer name and date",
  `insert into public.resources (type, name, description, phone, status) values ('helpline','{"en":"h"}','{"en":"d"}','1930','published')`,
);
await db.exec(
  `insert into public.resources (type, name, description, phone, status, reviewed_by, reviewed_on)
     values ('helpline','{"en":"h"}','{"en":"d"}','1930','published','Dr Rao',current_date)`,
);
ok("a resource with reviewer name and date can be published");
await mustBlock(
  "a resource needs a phone number or a website",
  `insert into public.resources (type, name, description) values ('guide','{"en":"h"}','{"en":"d"}')`,
);
await mustBlock(
  "a resource website must start with https://",
  `insert into public.resources (type, name, description, website_url) values ('guide','{"en":"h"}','{"en":"d"}','http://x.example')`,
);
await db.exec(
  `insert into public.badges (code, name, description, rule_type, rule_value) values ('admin_badge','{"en":"b"}','{"en":"d"}','lessons_completed',3)`,
);
ok("an admin can create a badge");
await mustBlock(
  "two badges cannot share a code",
  `insert into public.badges (code, name, description, rule_type) values ('admin_badge','{"en":"b"}','{"en":"d"}','quizzes_passed')`,
);
await mustBlock(
  "a badge needs a valid rule type",
  `insert into public.badges (code, name, description, rule_type) values ('bad_rule','{"en":"b"}','{"en":"d"}','free_money')`,
);
await asEditor();

console.log("Admin analytics (numbers must match direct counts)");
// Known data on top of what earlier tests created: two attempts on the new quiz (100% and 50%),
// where the 50% attempt answered the only question wrongly.
await asEditor();
await db.exec(
  `insert into public.quiz_attempts (id, user_id, quiz_id, score, total_questions, percentage, passed)
     values ('a0000000-0000-0000-0000-000000000003','${ASHA}','${NEWQ}',0,1,50,false);
   insert into public.quiz_attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
     values ('a0000000-0000-0000-0000-000000000003','11111111-0000-0000-0000-000000000001','21111111-0000-0000-0000-000000000001',false);`,
);
await asUser(ASHA);
const stats = (await rows(`select public.admin_analytics() as a`))[0].a;
const direct = (
  await rows(`select
    (select count(*)::int from public.profiles where role='learner') as learners,
    (select count(*)::int from public.lesson_progress where completed_at is not null) as lessons,
    (select count(*)::int from public.scenario_attempts) as scenarios,
    (select count(*)::int from public.quiz_attempts) as attempts,
    (select count(*)::int from public.lessons where status='published') as published_lessons`)
)[0];
const same = (label, got, want) =>
  Number(got) === want ? ok(label) : bad(label, `function says ${got}, direct count is ${want}`);
same("learner count matches", stats.learners, direct.learners);
same("completed lessons match", stats.lessons_completed, direct.lessons);
same("completed scenarios match", stats.scenarios_completed, direct.scenarios);
same("quiz attempts match", stats.quiz_attempts, direct.attempts);
same("published lessons match", stats.published_lessons, direct.published_lessons);
same(
  "completions per topic add up to all completed lessons",
  stats.completions.reduce((sum, c) => sum + Number(c.count), 0),
  direct.lessons,
);
same("sign-ups table has 12 weeks", stats.signups.length, 12);
same(
  "sign-ups in the last 12 weeks add up to the learners",
  stats.signups.reduce((sum, w) => sum + Number(w.count), 0),
  direct.learners,
);
const renamed = stats.quiz_scores.find((q) => q.title.en === "Renamed");
same("average score of the quiz = (100 + 50) / 2", renamed?.average, 75);
same("...from 2 attempts", renamed?.attempts, 2);
const missed = stats.most_missed.find((m) => m.question.en === "Q1?");
same("most-missed list counts 1 wrong answer", missed?.wrong, 1);
same("...out of 2 answers", missed?.answers, 2);
await asUser(RAVI);
await mustBlock("a learner cannot read analytics", `select public.admin_analytics()`);
await asUser(null);
await mustBlock("a visitor cannot read analytics", `select public.admin_analytics()`);
await asEditor();

console.log("Scam detection (history, feedback, reports)");
const H1 = "d1000000-0000-0000-0000-000000000001";
const H2 = "d1000000-0000-0000-0000-000000000002";
await asUser(null);
await mustBlock("visitor cannot read scan history", `select * from public.detection_history`);
await mustBlock(
  "visitor cannot save a scan",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level) values ('${RAVI}','message',10,'low')`,
);
await mustBlock("visitor cannot read scam reports", `select * from public.scam_reports`);
await mustBlock(
  "visitor cannot send a scam report",
  `insert into public.scam_reports (user_id, report_type, description) values ('${RAVI}','sms','a long enough description')`,
);

await asUser(RAVI);
await db.exec(
  `insert into public.detection_history (id, user_id, detection_type, risk_score, risk_level, detected_indicators)
   values ('${H1}','${RAVI}','message',85,'high','[{"code":"otp_request","weight":45}]')`,
);
await mustBlock(
  "learner cannot save a scan for someone else",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level) values ('${ASHA}','message',10,'low')`,
);
await mustBlock(
  "a risk level must agree with its score",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level) values ('${RAVI}','message',85,'low')`,
);
await mustBlock(
  "a score cannot be above 100",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level) values ('${RAVI}','url',120,'high')`,
);
await mustBlock(
  "the scan type must be message or url",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level) values ('${RAVI}','voice',10,'low')`,
);
await mustBlock(
  "the indicators must be a list",
  `insert into public.detection_history (user_id, detection_type, risk_score, risk_level, detected_indicators) values ('${RAVI}','url',10,'low','{"a":1}')`,
);
await mustEqual(
  "learner reads their own scan history",
  `select count(*)::int as n from public.detection_history`,
  [{ n: 1 }],
);
await mustBlock(
  "the history table has no column for the scanned text",
  `select message_text from public.detection_history`,
);

// another learner's rows are invisible and untouchable
await asUser(ASHA);
await db.exec(
  `insert into public.detection_history (id, user_id, detection_type, risk_score, risk_level)
   values ('${H2}','${ASHA}','url',20,'low')`,
);
await mustEqual(
  "learner cannot see another learner's scans",
  `select id from public.detection_history`,
  [{ id: H2 }],
);
const wiped = await rows(`delete from public.detection_history where id = '${H1}' returning id`);
if (wiped.length === 0) ok("learner cannot delete another learner's scan (0 rows)");
else bad("learner cannot delete another learner's scan", `${wiped.length} rows deleted`);
await mustBlock(
  "feedback cannot be given on someone else's scan",
  `insert into public.detection_feedback (detection_id, user_id, feedback) values ('${H1}','${ASHA}','helpful')`,
);
await mustBlock(
  "feedback cannot be written in another learner's name",
  `insert into public.detection_feedback (detection_id, user_id, feedback) values ('${H2}','${RAVI}','helpful')`,
);
await db.exec(
  `insert into public.detection_feedback (detection_id, user_id, feedback) values ('${H2}','${ASHA}','too_high')`,
);
await mustBlock(
  "one feedback answer per scan",
  `insert into public.detection_feedback (detection_id, user_id, feedback) values ('${H2}','${ASHA}','helpful')`,
);
await mustBlock(
  "feedback must be one of the allowed answers",
  `insert into public.detection_feedback (detection_id, user_id, feedback) values ('${H2}','${ASHA}','maybe')`,
);

// scam reports
await asUser(RAVI);
await db.exec(
  `insert into public.scam_reports (user_id, report_type, description)
   values ('${RAVI}','whatsapp','Someone asked me to pay a fee for a prize.')`,
);
await mustBlock(
  "learner cannot send a report in someone else's name",
  `insert into public.scam_reports (user_id, report_type, description) values ('${ASHA}','sms','a long enough description')`,
);
await mustBlock(
  "a report cannot start as already resolved",
  `insert into public.scam_reports (user_id, report_type, description, status) values ('${RAVI}','sms','a long enough description','resolved')`,
);
await mustBlock(
  "a report description needs at least 10 characters",
  `insert into public.scam_reports (user_id, report_type, description) values ('${RAVI}','sms','too short')`,
);
await mustBlock(
  "a report description is limited to 2000 characters",
  `insert into public.scam_reports (user_id, report_type, description) values ('${RAVI}','sms','${"x".repeat(2001)}')`,
);
await mustBlock(
  "a report type must be one of the listed kinds",
  `insert into public.scam_reports (user_id, report_type, description) values ('${RAVI}','telepathy','a long enough description')`,
);
const selfReview = await rows(
  `update public.scam_reports set status = 'resolved' where user_id = '${RAVI}' returning id`,
);
if (selfReview.length === 0) ok("learner cannot change the status of their own report (0 rows)");
else
  bad("learner cannot change the status of their own report", `${selfReview.length} rows changed`);
await mustEqual(
  "learner reads only their own reports",
  `select count(*)::int as n from public.scam_reports`,
  [{ n: 1 }],
);
await asUser(ASHA);
await mustEqual(
  "an admin can see every learner's report",
  `select count(*)::int as n from public.scam_reports`,
  [{ n: 1 }],
);
await db.exec(`update public.scam_reports set status = 'reviewing' where user_id = '${RAVI}'`);
await mustEqual(
  "admin can set a report to reviewing, which stamps the review time",
  `select status, reviewed_at is not null as stamped from public.scam_reports`,
  [{ status: "reviewing", stamped: true }],
);
await mustBlock(
  "even an admin cannot edit the description of a sent report",
  `update public.scam_reports set description = 'changed after the fact, long enough' where user_id = '${RAVI}'`,
);
await asUser(RAVI);
await mustEqual("the reporter sees the new status", `select status from public.scam_reports`, [
  { status: "reviewing" },
]);

// daily limits
await asEditor();
await db.exec(`delete from public.scam_reports`);
await db.exec(
  `insert into public.scam_reports (user_id, report_type, description)
   select '${RAVI}','sms','report number ' || g from generate_series(1,20) g`,
);
await asUser(RAVI);
await mustBlock(
  "more than 20 reports a day are refused",
  `insert into public.scam_reports (user_id, report_type, description) values ('${RAVI}','sms','one report too many today')`,
);

// statistics for the admin overview
await asUser(ASHA);
const dstats = (await rows(`select public.admin_detection_stats() as s`))[0].s;
same("detection stats count both saved scans", dstats.scans_total, 2);
same("detection stats count messages", dstats.by_type.message, 1);
same("detection stats count high-risk scans", dstats.by_level.high, 1);
same("detection stats count the reports", dstats.reports.new, 20);
same("detection stats count the feedback", dstats.feedback.too_high, 1);
await asUser(RAVI);
await mustBlock(
  "a learner cannot read detection statistics",
  `select public.admin_detection_stats()`,
);
await asUser(null);
await mustBlock(
  "a visitor cannot read detection statistics",
  `select public.admin_detection_stats()`,
);
await asEditor();

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
