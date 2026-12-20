-- 005_admin_save_functions.sql
-- One-call, all-or-nothing saving of a whole quiz or scenario from the admin screens.
--
-- Why functions? A quiz is five tables deep (quiz > questions > options). Saving it with many
-- separate calls could leave half a quiz behind if one call failed. A function runs as ONE
-- transaction: either everything is saved or nothing is.
--
-- The functions are SECURITY INVOKER: they run with the caller's own rights, so Row Level
-- Security still applies. A learner calling them is refused (and is_admin() is checked again).

-- ---------------------------------------------------------------------
-- save_quiz(payload) -> quiz id
-- payload: { id?, category_id, lesson_id?, slug, title, description?, pass_percentage, status,
--            reviewed_by?, reviewed_on?,
--            questions: [ { id, question_text, explanation,
--                           options: [ { id, option_text, is_correct } ] } ] }
-- Existing questions/options keep their ids (learner answers point at them). Rows missing from
-- the payload are deleted; if a removed question or option already has learner answers, the
-- database refuses (foreign key) and the whole save is rolled back: archive the quiz instead.
-- ---------------------------------------------------------------------
create or replace function public.save_quiz(p jsonb)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  qid   uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
  q     jsonb;
  o     jsonb;
  qn    int := 0;
  opn   int;
  q_id  uuid;
begin
  if not public.is_admin() then
    raise exception 'only admins can save quizzes' using errcode = '42501';
  end if;

  insert into public.quizzes (id, category_id, lesson_id, slug, title, description, pass_percentage,
                              status, reviewed_by, reviewed_on, created_by)
  values (qid,
          (p->>'category_id')::uuid,
          nullif(p->>'lesson_id', '')::uuid,
          p->>'slug',
          p->'title',
          nullif(p->'description', 'null'::jsonb),
          coalesce((p->>'pass_percentage')::int, 60),
          coalesce(p->>'status', 'draft'),
          nullif(p->>'reviewed_by', ''),
          nullif(p->>'reviewed_on', '')::date,
          auth.uid())
  on conflict (id) do update set
    category_id = excluded.category_id, lesson_id = excluded.lesson_id, slug = excluded.slug,
    title = excluded.title, description = excluded.description,
    pass_percentage = excluded.pass_percentage, status = excluded.status,
    reviewed_by = excluded.reviewed_by, reviewed_on = excluded.reviewed_on;

  -- questions that were removed in the editor
  delete from public.quiz_questions
   where quiz_id = qid
     and id not in (select (x->>'id')::uuid from jsonb_array_elements(p->'questions') x);

  for q in select * from jsonb_array_elements(p->'questions') loop
    qn := qn + 1;
    q_id := coalesce(nullif(q->>'id', '')::uuid, gen_random_uuid());

    insert into public.quiz_questions (id, quiz_id, question_text, explanation, sort_order)
    values (q_id, qid, q->'question_text', q->'explanation', qn)
    on conflict (id) do update set
      question_text = excluded.question_text, explanation = excluded.explanation,
      sort_order = excluded.sort_order
      where public.quiz_questions.quiz_id = excluded.quiz_id;
    -- an id that belongs to a different quiz must never be taken over
    if not exists (select 1 from public.quiz_questions where id = q_id and quiz_id = qid) then
      raise exception 'question % belongs to another quiz', q_id using errcode = '23503';
    end if;

    delete from public.quiz_options
     where question_id = q_id
       and id not in (select (x->>'id')::uuid from jsonb_array_elements(q->'options') x);
    -- "only one correct option" is enforced row by row, so clear the flag first
    update public.quiz_options set is_correct = false where question_id = q_id;

    opn := 0;
    for o in select * from jsonb_array_elements(q->'options') loop
      opn := opn + 1;
      insert into public.quiz_options (id, question_id, option_text, is_correct, sort_order)
      values (coalesce(nullif(o->>'id', '')::uuid, gen_random_uuid()), q_id, o->'option_text',
              coalesce((o->>'is_correct')::boolean, false), opn)
      on conflict (id) do update set
        option_text = excluded.option_text, is_correct = excluded.is_correct,
        sort_order = excluded.sort_order
        where public.quiz_options.question_id = excluded.question_id;
    end loop;
  end loop;

  return qid;
end;
$$;

-- ---------------------------------------------------------------------
-- save_scenario(payload) -> scenario id
-- payload: { id?, category_id, lesson_id?, slug, title, intro, difficulty, estimated_minutes,
--            status, reviewed_by?, reviewed_on?,
--            steps: [ { channel, sender_label?, situation,
--                       choices: [ { choice_text, feedback, is_safe } ] } ] }
-- Learner attempts store only the score, not step ids, so steps and choices are simply replaced.
-- ---------------------------------------------------------------------
create or replace function public.save_scenario(p jsonb)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  sid  uuid := coalesce(nullif(p->>'id', '')::uuid, gen_random_uuid());
  s    jsonb;
  c    jsonb;
  sn   int := 0;
  cn   int;
  s_id uuid;
begin
  if not public.is_admin() then
    raise exception 'only admins can save scenarios' using errcode = '42501';
  end if;

  insert into public.scenarios (id, category_id, lesson_id, slug, title, intro, difficulty,
                                estimated_minutes, status, reviewed_by, reviewed_on, created_by)
  values (sid,
          (p->>'category_id')::uuid,
          nullif(p->>'lesson_id', '')::uuid,
          p->>'slug',
          p->'title',
          p->'intro',
          coalesce(p->>'difficulty', 'beginner'),
          coalesce((p->>'estimated_minutes')::int, 3),
          coalesce(p->>'status', 'draft'),
          nullif(p->>'reviewed_by', ''),
          nullif(p->>'reviewed_on', '')::date,
          auth.uid())
  on conflict (id) do update set
    category_id = excluded.category_id, lesson_id = excluded.lesson_id, slug = excluded.slug,
    title = excluded.title, intro = excluded.intro, difficulty = excluded.difficulty,
    estimated_minutes = excluded.estimated_minutes, status = excluded.status,
    reviewed_by = excluded.reviewed_by, reviewed_on = excluded.reviewed_on;

  delete from public.scenario_steps where scenario_id = sid;  -- choices go with them (cascade)

  for s in select * from jsonb_array_elements(p->'steps') loop
    sn := sn + 1;
    s_id := gen_random_uuid();
    insert into public.scenario_steps (id, scenario_id, step_number, channel, sender_label, situation)
    values (s_id, sid, sn, coalesce(s->>'channel', 'other'),
            nullif(s->'sender_label', 'null'::jsonb), s->'situation');

    cn := 0;
    for c in select * from jsonb_array_elements(s->'choices') loop
      cn := cn + 1;
      insert into public.scenario_choices (step_id, choice_text, feedback, is_safe, sort_order)
      values (s_id, c->'choice_text', c->'feedback', coalesce((c->>'is_safe')::boolean, false), cn);
    end loop;
  end loop;

  return sid;
end;
$$;

-- Only logged-in users may call them (and the functions then check is_admin()).
revoke all on function public.save_quiz(jsonb) from public;
revoke all on function public.save_scenario(jsonb) from public;
grant execute on function public.save_quiz(jsonb) to authenticated;
grant execute on function public.save_scenario(jsonb) to authenticated;
