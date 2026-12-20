-- =====================================================================
-- CyberShield · Migration 004 · Indexes for foreign keys and common lookups
-- Run AFTER 003_rls_policies.sql. (Primary keys and UNIQUE columns are indexed already.)
-- =====================================================================

create index lessons_category_idx        on public.lessons   (category_id, status, sort_order);
create index scenarios_category_idx      on public.scenarios (category_id, status);
create index scenarios_lesson_idx        on public.scenarios (lesson_id);
create index quizzes_category_idx        on public.quizzes   (category_id, status);
create index quizzes_lesson_idx          on public.quizzes   (lesson_id);

create index scenario_choices_step_idx   on public.scenario_choices (step_id, sort_order);
create index quiz_questions_quiz_idx     on public.quiz_questions   (quiz_id, sort_order);
create index quiz_options_question_idx   on public.quiz_options     (question_id, sort_order);

create index lesson_progress_user_idx    on public.lesson_progress    (user_id);
create index lesson_progress_lesson_idx  on public.lesson_progress    (lesson_id);
create index scenario_attempts_user_idx  on public.scenario_attempts  (user_id);
create index scenario_attempts_scen_idx  on public.scenario_attempts  (scenario_id);
create index quiz_attempts_user_quiz_idx on public.quiz_attempts      (user_id, quiz_id, submitted_at);
create index quiz_attempts_quiz_idx      on public.quiz_attempts      (quiz_id);
create index quiz_answers_question_idx   on public.quiz_attempt_answers (question_id);
create index quiz_answers_option_idx     on public.quiz_attempt_answers (selected_option_id);
create index user_badges_user_idx        on public.user_badges (user_id);
create index user_badges_badge_idx       on public.user_badges (badge_id);
create index badges_category_idx         on public.badges (category_id);
create index resources_status_idx        on public.resources (status, is_featured, sort_order);
