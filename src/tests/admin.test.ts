import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { missingByLanguage, quizFields, scenarioFields } from "@/lib/admin/completeness";
import {
  newChoice,
  newOption,
  newQuestion,
  newQuizDraft,
  newScenarioDraft,
  newStep,
} from "@/lib/admin/defaults";
import { mapSaveError } from "@/lib/admin/errors";
import { moveItem, removeAt, replaceAt } from "@/lib/admin/list";
import {
  quizPayload,
  scenarioPayload,
  toOptionalTranslated,
  toTranslated,
} from "@/lib/admin/payload";
import { isValidSlug, slugify } from "@/lib/admin/slug";
import {
  emptyText,
  errorCodes,
  toText3,
  type QuizDraft,
  type ScenarioDraft,
  type Text3,
} from "@/lib/admin/types";
import { validateQuiz, validateScenario } from "@/lib/admin/validate";
import { quizDraftSchema, scenarioDraftSchema } from "@/lib/validation/admin";

const u = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const text = (en: string, kn = "", hi = ""): Text3 => ({ en, kn, hi });

const quiz = (over: Partial<QuizDraft> = {}): QuizDraft => ({
  categoryId: u(1),
  lessonId: "",
  slug: "otp-basics",
  title: text("OTP basics"),
  description: emptyText(),
  passPercentage: 60,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
  questions: [
    {
      id: u(10),
      text: text("Q?"),
      explanation: text("Because"),
      options: [
        { id: u(11), text: text("A"), correct: true },
        { id: u(12), text: text("B"), correct: false },
      ],
    },
  ],
  ...over,
});

const scenario = (over: Partial<ScenarioDraft> = {}): ScenarioDraft => ({
  categoryId: u(1),
  lessonId: "",
  slug: "urgent-sms",
  title: text("Urgent SMS"),
  intro: text("Intro"),
  difficulty: "beginner",
  minutes: 3,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
  steps: [
    {
      id: u(20),
      channel: "sms",
      sender: emptyText(),
      situation: text("Update now"),
      choices: [
        { id: u(21), text: text("Tap"), feedback: text("No"), safe: false },
        { id: u(22), text: text("Ignore"), feedback: text("Yes"), safe: true },
      ],
    },
  ],
  ...over,
});

const codes = (items: { code: string }[]) => items.map((i) => i.code);

describe("validateQuiz", () => {
  it("accepts a correct quiz", () => {
    expect(validateQuiz(quiz())).toEqual([]);
  });
  it("needs a title, a valid slug and a topic", () => {
    expect(
      codes(validateQuiz(quiz({ title: text("  "), slug: "Bad Slug", categoryId: "" }))),
    ).toEqual(["needTitle", "needSlug", "needTopic"]);
  });
  it("needs at least one question", () => {
    expect(codes(validateQuiz(quiz({ questions: [] })))).toEqual(["needQuestion"]);
  });
  it("needs exactly one correct option, and says which question", () => {
    const q = quiz();
    q.questions[0].options[1].correct = true;
    expect(validateQuiz(q)).toEqual([{ code: "needOneCorrect", at: "q1" }]);
    q.questions[0].options.forEach((o) => (o.correct = false));
    expect(validateQuiz(q)).toEqual([{ code: "needOneCorrect", at: "q1" }]);
  });
  it("needs two to six options with English text", () => {
    const q = quiz();
    q.questions[0].options = [{ id: u(11), text: text(""), correct: true }];
    expect(validateQuiz(q)).toEqual([
      { code: "needOptions", at: "q1" },
      { code: "needOptionText", at: "q1.o1" },
    ]);
  });
  it("needs English text and explanation for each question", () => {
    const q = quiz();
    q.questions[0].text = text("", "ಕನ್ನಡ");
    q.questions[0].explanation = text("");
    expect(codes(validateQuiz(q))).toEqual(["needQuestionText", "needExplanation"]);
  });
  it("checks the pass mark range", () => {
    expect(codes(validateQuiz(quiz({ passPercentage: 0 })))).toEqual(["badPassMark"]);
    expect(codes(validateQuiz(quiz({ passPercentage: 101 })))).toEqual(["badPassMark"]);
    expect(codes(validateQuiz(quiz({ passPercentage: 60.5 })))).toEqual(["badPassMark"]);
  });
  it("publishing needs reviewer and date", () => {
    expect(codes(validateQuiz(quiz({ status: "published" })))).toEqual(["needReview"]);
    expect(
      validateQuiz(quiz({ status: "published", reviewedBy: "Dr Rao", reviewedOn: "2027-01-05" })),
    ).toEqual([]);
    expect(validateQuiz(quiz({ status: "pending_review" }))).toEqual([]);
  });
  it("does not allow a description in Kannada without English", () => {
    expect(codes(validateQuiz(quiz({ description: text("", "ವಿವರಣೆ") })))).toEqual([
      "needEnglishFirst",
    ]);
  });
});

describe("validateScenario", () => {
  it("accepts a correct scenario", () => {
    expect(validateScenario(scenario())).toEqual([]);
  });
  it("needs at least one safe choice in every step", () => {
    const s = scenario();
    s.steps[0].choices[1].safe = false;
    expect(validateScenario(s)).toEqual([{ code: "needSafeChoice", at: "s1" }]);
  });
  it("needs two to four choices per step", () => {
    const s = scenario();
    s.steps[0].choices = [s.steps[0].choices[1]];
    expect(validateScenario(s)).toEqual([{ code: "needChoices", at: "s1" }]);
    const many = scenario();
    for (let i = 0; i < 3; i++)
      many.steps[0].choices.push({
        id: u(30 + i),
        text: text("x"),
        feedback: text("y"),
        safe: false,
      });
    expect(validateScenario(many)).toEqual([{ code: "needChoices", at: "s1" }]);
  });
  it("needs English choice text and feedback, and says where", () => {
    const s = scenario();
    s.steps[0].choices[0].text = text("");
    s.steps[0].choices[1].feedback = text("");
    expect(validateScenario(s)).toEqual([
      { code: "needChoiceText", at: "s1.c1" },
      { code: "needFeedback", at: "s1.c2" },
    ]);
  });
  it("needs steps, an introduction and sensible minutes", () => {
    expect(codes(validateScenario(scenario({ steps: [], intro: text(""), minutes: 0 })))).toEqual([
      "needIntro",
      "badMinutes",
      "needStep",
    ]);
  });
});

describe("slug", () => {
  it("makes a clean slug", () => {
    expect(slugify("Never share your OTP!")).toBe("never-share-your-otp");
    expect(slugify("  Été -- café  ")).toBe("ete-cafe");
    expect(slugify("ಕನ್ನಡ")).toBe("");
  });
  it("never ends with a hyphen after shortening", () => {
    expect(slugify("a ".repeat(60))).not.toMatch(/-$/);
  });
  it("validates like the database", () => {
    expect(isValidSlug("otp-basics")).toBe(true);
    expect(isValidSlug("OTP")).toBe(false);
    expect(isValidSlug("a--b")).toBe(false);
    expect(isValidSlug("-a")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
});

describe("payload", () => {
  it("leaves empty languages out", () => {
    expect(toTranslated(text(" Hello ", "", "नमस्ते"))).toEqual({ en: "Hello", hi: "नमस्ते" });
    expect(toOptionalTranslated(emptyText())).toBeNull();
  });
  it("builds the quiz payload with ids and no empty translations", () => {
    const p = quizPayload(quiz({ id: u(99), lessonId: u(5) }));
    expect(p.id).toBe(u(99));
    expect(p.lesson_id).toBe(u(5));
    expect(p.description).toBeNull();
    expect(p.reviewed_by).toBeNull();
    expect(p.questions[0].options.map((o) => o.is_correct)).toEqual([true, false]);
    expect(p.title).toEqual({ en: "OTP basics" });
  });
  it("builds the scenario payload", () => {
    const p = scenarioPayload(scenario());
    expect(p.steps[0].sender_label).toBeNull();
    expect(p.steps[0].choices.map((c) => c.is_safe)).toEqual([false, true]);
    expect(p.estimated_minutes).toBe(3);
  });
  it("converts database values to editor text", () => {
    expect(toText3({ en: "a", kn: "b" })).toEqual({ en: "a", kn: "b", hi: "" });
    expect(toText3(null)).toEqual(emptyText());
  });
});

describe("shape validation of browser input", () => {
  it("accepts a good draft and rejects junk", () => {
    expect(quizDraftSchema.safeParse(quiz()).success).toBe(true);
    expect(scenarioDraftSchema.safeParse(scenario()).success).toBe(true);
    expect(quizDraftSchema.safeParse({ ...quiz(), status: "hacked" }).success).toBe(false);
    expect(quizDraftSchema.safeParse({ ...quiz(), categoryId: "not-a-uuid" }).success).toBe(false);
    expect(scenarioDraftSchema.safeParse({ ...scenario(), steps: "x" }).success).toBe(false);
  });
  it("limits very long text", () => {
    expect(quizDraftSchema.safeParse(quiz({ title: text("x".repeat(5000)) })).success).toBe(false);
  });
});

describe("mapSaveError", () => {
  it("maps database error codes to friendly codes", () => {
    expect(mapSaveError({ code: "42501" })).toBe("notAllowed");
    expect(mapSaveError({ code: "23505" })).toBe("slugTaken");
    expect(mapSaveError({ code: "23503" })).toBe("inUse");
    expect(
      mapSaveError({
        code: "23514",
        message: 'violates check constraint "quizzes_published_requires_review"',
      }),
    ).toBe("needReview");
    expect(mapSaveError({ code: "23514", message: "other" })).toBe("invalid");
    expect(mapSaveError({ code: "XX000" })).toBe("saveFailed");
    expect(mapSaveError({})).toBe("saveFailed");
  });
});

describe("error messages", () => {
  it("every error code has text in English", () => {
    const en = JSON.parse(readFileSync("messages/en.json", "utf8"));
    for (const code of errorCodes) expect(en.adminEdit.err[code], code).toBeTruthy();
  });
});

describe("translation completeness", () => {
  it("counts what is still missing in each language", () => {
    const q = quiz({ title: text("OTP basics", "OTP ಮೂಲಗಳು") });
    q.questions[0].text = text("Q?", "ಪ್ರಶ್ನೆ?");
    const missing = missingByLanguage(quizFields(q));
    // counted fields: title, question, explanation, option A, option B (the empty optional description is not counted)
    expect(missing).toEqual({ en: 0, kn: 3, hi: 5 });
  });
  it("optional fields only count once English is written", () => {
    const q = quiz({ description: text("A description") });
    expect(missingByLanguage(quizFields(q)).kn).toBe(6);
    expect(missingByLanguage(quizFields(quiz())).kn).toBe(5);
  });
  it("reports a language as complete when every field is filled", () => {
    const s = scenario({ title: text("a", "b", "c"), intro: text("a", "b", "c") });
    s.steps[0].situation = text("a", "b", "c");
    s.steps[0].choices.forEach((c) => {
      c.text = text("a", "b", "c");
      c.feedback = text("a", "b", "c");
    });
    expect(missingByLanguage(scenarioFields(s))).toEqual({ en: 0, kn: 0, hi: 0 });
  });
});

describe("list helpers", () => {
  it("moves items without changing the original", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(list, 1, 1)).toEqual(["a", "c", "b"]);
    expect(list).toEqual(["a", "b", "c"]);
  });
  it("does nothing at the ends", () => {
    expect(moveItem(["a", "b"], 0, -1)).toEqual(["a", "b"]);
    expect(moveItem(["a", "b"], 1, 1)).toEqual(["a", "b"]);
  });
  it("removes and replaces by position", () => {
    expect(removeAt(["a", "b", "c"], 1)).toEqual(["a", "c"]);
    expect(replaceAt(["a", "b"], 1, "z")).toEqual(["a", "z"]);
  });
});

describe("new item defaults", () => {
  it("start valid-looking: a quiz question has two options with one correct", () => {
    const d = newQuizDraft();
    expect(d.questions).toHaveLength(1);
    expect(d.questions[0].options.filter((o) => o.correct)).toHaveLength(1);
  });
  it("a new scenario step starts with two choices, one safe", () => {
    const d = newScenarioDraft();
    expect(d.steps[0].choices).toHaveLength(2);
    expect(d.steps[0].choices.filter((c) => c.safe)).toHaveLength(1);
  });
  it("every generated id is unique", () => {
    const ids = [newQuestion().id, newQuestion().id, newStep().id, newChoice().id, newOption().id];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
