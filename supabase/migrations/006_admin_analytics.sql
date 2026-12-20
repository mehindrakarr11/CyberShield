-- 006_admin_analytics.sql
-- One call that returns every number on the admin overview / analytics page.
--
-- Why a function? The numbers are counted INSIDE the database. Fetching every row into the
-- website and counting there would be wrong once a table has more than ~1000 rows (the API
-- returns at most 1000 rows per request) and slower. The function also makes the numbers
-- easy to check: the database tests compare them with direct counts.
--
-- SECURITY INVOKER + is_admin() check: only an admin gets an answer; everyone else is refused.
-- No personal data is returned: only counts, averages and content titles.
create or replace function public.admin_analytics()
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'only admins can read analytics' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'learners',            (select count(*) from public.profiles where role = 'learner'),
    'lessons_completed',   (select count(*) from public.lesson_progress where completed_at is not null),
    'scenarios_completed', (select count(*) from public.scenario_attempts),
    'quiz_attempts',       (select count(*) from public.quiz_attempts),
    'published_lessons',   (select count(*) from public.lessons where status = 'published'),
    'published_resources', (select count(*) from public.resources where status = 'published'),

    -- items waiting for a faculty review
    'pending_review', jsonb_build_object(
      'lessons',   (select count(*) from public.lessons   where status = 'pending_review'),
      'scenarios', (select count(*) from public.scenarios where status = 'pending_review'),
      'quizzes',   (select count(*) from public.quizzes   where status = 'pending_review'),
      'resources', (select count(*) from public.resources where status = 'pending_review')
    ),

    -- new learners per week for the last 12 weeks (weeks with nobody still appear, as 0)
    'signups', coalesce((
      select jsonb_agg(jsonb_build_object('week', w.start::date, 'count', w.n) order by w.start)
      from (
        select gs.start,
               (select count(*) from public.profiles p
                 where p.role = 'learner'
                   and p.created_at >= gs.start and p.created_at < gs.start + interval '7 days') as n
        from generate_series(date_trunc('week', now()) - interval '11 weeks',
                             date_trunc('week', now()), interval '7 days') as gs(start)
      ) w), '[]'::jsonb),

    -- completed lessons per topic
    'completions', coalesce((
      select jsonb_agg(jsonb_build_object('name', c.name, 'count', coalesce(n.cnt, 0)) order by c.sort_order, c.slug)
      from public.categories c
      left join (
        select l.category_id, count(*) as cnt
        from public.lesson_progress lp join public.lessons l on l.id = lp.lesson_id
        where lp.completed_at is not null
        group by l.category_id
      ) n on n.category_id = c.id), '[]'::jsonb),

    -- average score per quiz (only quizzes that have been taken)
    'quiz_scores', coalesce((
      select jsonb_agg(jsonb_build_object('title', s.title, 'average', s.average, 'attempts', s.attempts) order by s.title->>'en')
      from (
        select q.title, round(avg(a.percentage)::numeric, 1) as average, count(*) as attempts
        from public.quiz_attempts a join public.quizzes q on q.id = a.quiz_id
        group by q.id, q.title
      ) s), '[]'::jsonb),

    -- the 5 questions answered wrongly most often (share of wrong answers)
    'most_missed', coalesce((
      select jsonb_agg(jsonb_build_object('question', m.question_text, 'quiz', m.quiz_title,
                                          'wrong', m.wrong, 'answers', m.answers)
                       order by m.wrong::numeric / m.answers desc, m.answers desc)
      from (
        select qq.question_text, qz.title as quiz_title,
               count(*) filter (where not ans.is_correct) as wrong,
               count(*) as answers
        from public.quiz_attempt_answers ans
        join public.quiz_questions qq on qq.id = ans.question_id
        join public.quizzes qz on qz.id = qq.quiz_id
        group by qq.id, qq.question_text, qz.title
        having count(*) filter (where not ans.is_correct) > 0
        order by count(*) filter (where not ans.is_correct)::numeric / count(*) desc, count(*) desc
        limit 5
      ) m), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_analytics() from public;
grant execute on function public.admin_analytics() to authenticated;
