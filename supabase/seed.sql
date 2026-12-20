-- =====================================================================
-- CyberShield · Development seed data (SAMPLE ONLY)
-- Run AFTER migrations 001-004, in the Supabase SQL Editor of the DEV project.
--
-- IMPORTANT
--  * This is placeholder content so the team can build and test screens.
--  * It is NOT faculty-approved. Real content is entered through the Admin
--    dashboard after faculty review. Do not run this on the production project.
--  * Kannada and Hindi text here is a short sample and must be checked by a fluent
--    speaker. Some fields intentionally have English only, to test the fallback.
--  * All bank names, numbers and links are fictional.
-- =====================================================================

-- Categories ----------------------------------------------------------
insert into public.categories (id, slug, name, description, icon, sort_order) values
('c0000000-0000-0000-0000-000000000001', 'upi-payment-fraud',
  '{"en":"UPI and Online Payment Fraud","kn":"UPI ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿ ವಂಚನೆ","hi":"UPI और ऑनलाइन भुगतान धोखाधड़ी"}',
  '{"en":"How payment tricks work and how to stay safe when you pay or receive money."}',
  'smartphone', 1),
('c0000000-0000-0000-0000-000000000002', 'otp-calls-authorities',
  '{"en":"OTP, Phone Calls and Fake Authorities","kn":"OTP, ಫೋನ್ ಕರೆಗಳು ಮತ್ತು ನಕಲಿ ಅಧಿಕಾರಿಗಳು","hi":"OTP, फोन कॉल और नकली अधिकारी"}',
  '{"en":"Why you should never share an OTP and how to handle calls from people claiming to be officials."}',
  'phone', 2);

-- Lessons (reviewed_by marks these as sample data) ----------------------
insert into public.lessons
  (id, category_id, slug, title, summary, body, key_takeaways, difficulty, estimated_minutes, audience, sort_order,
   status, reviewed_by, reviewed_on)
values
('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'never-share-your-otp',
  '{"en":"Never share your OTP","kn":"ನಿಮ್ಮ OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ","hi":"अपना OTP किसी को न बताएं"}',
  '{"en":"An OTP is a secret code. Anyone who asks for it is trying to take your money.","kn":"OTP ಒಂದು ರಹಸ್ಯ ಸಂಕೇತ. ಅದನ್ನು ಕೇಳುವವರು ನಿಮ್ಮ ಹಣವನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ಪ್ರಯತ್ನಿಸುತ್ತಿದ್ದಾರೆ.","hi":"OTP एक गुप्त कोड है। जो भी इसे मांगे, वह आपका पैसा लेने की कोशिश कर रहा है।"}',
  '{"en":"## What it is\nAn OTP (one-time password) is a short code sent to your phone to confirm a payment or a login.\n\n## How the trick works\nA caller pretends to be from your bank and says your account will be blocked. To \"fix\" it, they ask for the code that just arrived on your phone.\n\n## Warning signs\n- You are told to act **right now**.\n- Someone asks for a code, PIN or password.\n- The caller sounds official but you did not contact them first.\n\n## What to do\n1. Do not share the code with anyone, ever.\n2. Hang up.\n3. Call your bank using the number printed on your card or on its official website.\n\n## Where to report\nSee the Resource Directory for official reporting channels."}',
  '{"en":"- A bank will never ask for your OTP.\n- Hang up and call the official number yourself.\n- Anyone can be targeted. It is not your fault."}',
  'beginner', 4, '{general,senior,student}', 1, 'published', 'SAMPLE DATA - not faculty reviewed', current_date),
('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'fake-collect-request',
  '{"en":"The fake payment request","hi":"नकली पेमेंट रिक्वेस्ट"}',
  '{"en":"Approving a request never gives you money. It only takes money out."}',
  '{"en":"## What it is\nA stranger sends a \"collect request\" and says it will bring you a refund or a prize.\n\n## Warning signs\n- You did not ask for any payment.\n- The message promises money for pressing Approve.\n\n## What to do\nDecline the request. Receiving money never needs your PIN."}',
  '{"en":"- You never enter a PIN to receive money."}',
  'beginner', 3, '{general}', 1, 'published', 'SAMPLE DATA - not faculty reviewed', current_date);

-- Scenario: the urgent bank SMS (three steps) ---------------------------
insert into public.scenarios (id, category_id, lesson_id, slug, title, intro, estimated_minutes,
  status, reviewed_by, reviewed_on) values
('e0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001',
  'the-urgent-bank-sms',
  '{"en":"The urgent bank SMS","hi":"बैंक का अचानक आया SMS"}',
  '{"en":"You are at home when your phone buzzes. This is an example only: all names are fictional."}',
  3, 'published', 'SAMPLE DATA - not faculty reviewed', current_date);

insert into public.scenario_steps (id, scenario_id, step_number, channel, sender_label, situation) values
('e1000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 1, 'sms',
  '{"en":"EX-BANK (example)"}',
  '{"en":"Your Example Bank account will be blocked today. Update your KYC now: [example link]"}'),
('e1000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001', 2, 'call',
  '{"en":"Unknown number (example)"}',
  '{"en":"A caller says he is from the bank. He asks for the code that just arrived on your phone, \"to cancel the blocking\"."}'),
('e1000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000001', 3, 'other', null,
  '{"en":"You are still worried and want to be sure your account is fine."}');

insert into public.scenario_choices (step_id, choice_text, feedback, is_safe, sort_order) values
('e1000000-0000-0000-0000-000000000001', '{"en":"Tap the link and update my details"}',
  '{"en":"Unsafe. Links in urgent messages can lead to fake websites that steal your information."}', false, 1),
('e1000000-0000-0000-0000-000000000001', '{"en":"Ignore the SMS and open my bank''s official app myself"}',
  '{"en":"Safe. Checking through the official app means you are never relying on a stranger''s link."}', true, 2),
('e1000000-0000-0000-0000-000000000001', '{"en":"Reply to the SMS to ask what is wrong"}',
  '{"en":"Unsafe. Replying tells the sender that your number is active and may bring more messages."}', false, 3),
('e1000000-0000-0000-0000-000000000002', '{"en":"Give the code so my account is not blocked"}',
  '{"en":"Unsafe. A bank never asks for your OTP. Anyone who has it can take money from your account."}', false, 1),
('e1000000-0000-0000-0000-000000000002', '{"en":"Hang up and never share the code"}',
  '{"en":"Safe. Ending the call is the right move. You owe a caller no explanation."}', true, 2),
('e1000000-0000-0000-0000-000000000002', '{"en":"Ask him to send an email instead"}',
  '{"en":"Unsafe. The caller is still in control of the conversation. Hang up instead."}', false, 3),
('e1000000-0000-0000-0000-000000000003', '{"en":"Call the number printed on my bank card"}',
  '{"en":"Safe. A number you already trust is the safest way to confirm anything about your account."}', true, 1),
('e1000000-0000-0000-0000-000000000003', '{"en":"Call back the number that just called me"}',
  '{"en":"Unsafe. That number belongs to the caller, not to your bank."}', false, 2);

-- Quiz: OTP basics (three questions) ------------------------------------
insert into public.quizzes (id, category_id, lesson_id, slug, title, description, pass_percentage,
  status, reviewed_by, reviewed_on) values
('f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001',
  'otp-basics',
  '{"en":"OTP basics","hi":"OTP की बुनियादी बातें"}',
  '{"en":"Three quick questions about OTPs."}', 60,
  'published', 'SAMPLE DATA - not faculty reviewed', current_date);

insert into public.quiz_questions (id, quiz_id, question_text, explanation, sort_order) values
('f1000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001',
  '{"en":"A caller from \"your bank\" asks for the OTP you just received. What should you do?"}',
  '{"en":"Banks never ask for an OTP. Hang up and call the number on your card."}', 1),
('f1000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000001',
  '{"en":"You need to enter your PIN to receive money."}',
  '{"en":"False. A PIN is only needed to send money, never to receive it."}', 2),
('f1000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000001',
  '{"en":"Which of these is a warning sign of a scam message?"}',
  '{"en":"Pressure to act immediately is one of the most common warning signs."}', 3);

insert into public.quiz_options (question_id, option_text, is_correct, sort_order) values
('f1000000-0000-0000-0000-000000000001', '{"en":"Share it, because the caller sounds official"}', false, 1),
('f1000000-0000-0000-0000-000000000001', '{"en":"Hang up and call my bank on the number printed on my card"}', true, 2),
('f1000000-0000-0000-0000-000000000001', '{"en":"Share only the first three digits"}', false, 3),
('f1000000-0000-0000-0000-000000000002', '{"en":"True"}', false, 1),
('f1000000-0000-0000-0000-000000000002', '{"en":"False"}', true, 2),
('f1000000-0000-0000-0000-000000000003', '{"en":"It asks you to act right now"}', true, 1),
('f1000000-0000-0000-0000-000000000003', '{"en":"It uses your correct name"}', false, 2),
('f1000000-0000-0000-0000-000000000003', '{"en":"It arrives during the day"}', false, 3);

-- Badges ----------------------------------------------------------------
insert into public.badges (code, name, description, icon, rule_type, rule_value, sort_order) values
('first_lesson',     '{"en":"First Lesson"}',     '{"en":"Finish your first lesson."}',        'book-open',   'lessons_completed',   1, 1),
('scenario_starter', '{"en":"Scenario Starter"}', '{"en":"Complete your first scenario."}',   'route',       'scenarios_completed', 1, 2),
('quiz_pass',        '{"en":"Quiz Pass"}',        '{"en":"Pass a quiz."}',                     'check-circle','quizzes_passed',      1, 3),
('perfect_score',    '{"en":"Perfect Score"}',    '{"en":"Score 100% in a quiz."}',            'star',        'perfect_quiz',        1, 4);

-- Resource: placeholder only (real helplines must be verified by the team and faculty) ---
insert into public.resources (type, name, description, website_url, is_featured, sort_order,
  status, reviewed_by, reviewed_on) values
('guide',
  '{"en":"Sample resource (replace with a verified entry)"}',
  '{"en":"Placeholder so the directory page has something to show. Replace with real, faculty-verified helplines and portals."}',
  'https://example.org', true, 1, 'published', 'SAMPLE DATA - not faculty reviewed', current_date);
