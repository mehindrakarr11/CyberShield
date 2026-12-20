# CyberShield user guide

CyberShield helps you learn how to spot and avoid digital fraud. It is for learning only. It does **not** check links, find scams or test security. If something has already gone wrong, use the **Resources** page to find out where to report it.

The site works in **English**, **ಕನ್ನಡ** and **हिन्दी**. You can use it on a phone, tablet or computer.

---

## Part 1: For learners

### The three-step path

1. **Learn**: read a short lesson.
2. **Practise**: play a scenario, a short story where you choose what to do.
3. **Test**: take a quiz to see what you remember.

You do not need an account to read lessons and find help. You need a free account to save your progress, play scenarios and take quizzes.

### Make reading easier

- **Language**: the three language names are always at the top of the page. Press one and you stay on the same page in the new language. If a text has not been translated yet, you see the English text with a small note.
- **Text size**: press the **A** buttons at the top (small, large, extra large). The site remembers your choice on this device.
- **Print a lesson**: open a lesson and press **Print this lesson**. Menus and buttons are left out.
- **Keyboard**: press **Tab** to move, **Enter** to press a button. The first Tab shows a "Skip to content" link.

### Create an account

1. Press **Register**.
2. Enter your name, email, a password, your preferred language and your age group.
3. Open the email we send you and press its link to finish.

We never ask for bank details, card numbers, OTPs or ID numbers. **If anyone asks you for these in the name of CyberShield, it is not us.** The Privacy page lists exactly what we keep.

Forgot your password? Press **Log in**, then **Forgot password**, and follow the email.

### Learn

Go to **Learn**. Pick a topic, then a lesson. Each lesson explains what the fraud is, how it works, the warning signs, what to do, and where to report it. At the bottom you can go to the next lesson, or to a related scenario or quiz.

Press **Mark lesson complete** when you finish. Use the search box and the filters to find lessons by word, audience or level.

Every lesson shows who reviewed it and when.

### Practise with a scenario

A scenario shows a pretend message or call, for example an SMS. Everything in it is made up and marked **Example only**. Choose what you would do. You see at once why the choice was safe or unsafe, then you continue. At the end you see how many safe decisions you made. There is no timer and you can play again any time.

### Take a quiz

You see one question at a time, with "Question 3 of 8". You can go back and change an answer before you submit. After you submit, you see your score, whether you passed (60 % or more), and for each question your answer, the right answer and a short explanation. There is no timer. You can retake any quiz.

### See your progress

- **Dashboard**: a greeting, your overall progress, a **Continue learning** button, progress per topic and your recent activity.
- **Progress**: how much you finished in each topic, a table of all your quiz attempts and a chart of your scores.
- **Achievements**: badges you earned and badges still to earn, with how to earn each one. Progress is always shown in words and numbers too, never only as a badge.

### Resources and where to report fraud

The **Resources** page starts with **Where to report fraud**: official helplines and portals. Every entry shows when it was last checked. Phone numbers can be tapped on a phone. Links to other websites open in a new tab and leave CyberShield.

### Your profile

Under **Profile** you can change your name, language, age group and password.

---

## Part 2: For administrators

Only accounts with the **admin** role see the **Admin** link. The first admin is created in the database (README, step 7).

### The admin menu

| Page | What it is for |
|---|---|
| Overview | How many learners and items; items waiting for review; four charts (new learners, completions per topic, average quiz scores, most-missed questions). Each chart has a "Show as a table" button. |
| Topics | Create, edit and hide topics (fraud categories). |
| Lessons | Write lessons in three languages with Markdown. Press **Preview as learner** to see the real page. |
| Scenarios | Write the story, its steps and the choices, each marked safe or unsafe, with feedback. |
| Quizzes | Questions with options, the correct option and an explanation. |
| Resources | Helplines, portals and guides with phone, website and verified date. |
| Badges | Change badge names, descriptions and goals. |
| Content readiness | Checks the launch targets (see below). |
| Learners | A read-only list: name, language, age group, join date and counts. Never emails or passwords. |

### How content moves

**Draft → Waiting for review → Published → Archived**

1. Write the content. Use the language bar to switch between English, Kannada and Hindi. The bar shows how many fields each language still needs. English is required; the others can follow.
2. When a faculty member has checked it, fill in **Reviewer name** and **Review date**.
3. Set the status to **Published**. **The system refuses to publish without reviewer name and date**, in the editor, on the server and in the database.
4. To remove something, press **Archive**. Nothing is ever deleted, so learners keep their progress. **Restore as draft** brings it back as a draft; it must be reviewed and published again.

### Writing rules (agreed with faculty)

- Use only content faculty have approved. Say "anyone can be targeted", never blame the victim.
- Use made-up names, numbers and websites in lessons, scenarios and quizzes. Real phone numbers and websites belong only in **Resources**, after verification.
- End every lesson with **what to do** and **where to report**.
- Kannada and Hindi texts need a fluent speaker to check them before publishing.
- Never ask learners for personal or financial details in any text.

### Content readiness page

**Admin → Content readiness** compares the published content with the launch targets:

- at least 6 topics, 12 lessons, 6 scenarios, 6 quizzes and 8 resources;
- at least 80 % of published items fully written in each language (every question, option and step counts);
- every published item has a reviewer name and date.

It also lists, with a link to each editor, what is still missing in Kannada or Hindi. Only published content counts. Sample content from the seed file is not approved content: archive it before launch.

### Known limits

- "Preview as learner" works for lessons only.
- There is no screen to make someone an admin; do it in the database.
- There is no export or import of content, and no way for learners to delete their own accounts. Ask an admin to do it in the database.
- The Learners page counts are accurate up to about 1,000 learners.
