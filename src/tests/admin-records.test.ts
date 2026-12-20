import { describe, expect, it } from "vitest";
import { mapSaveError } from "@/lib/admin/errors";
import { badgeRow, categoryRow, lessonRow, resourceRow } from "@/lib/admin/payload-records";
import {
  emptyText,
  type BadgeDraft,
  type CategoryDraft,
  type LessonDraft,
  type ResourceDraft,
} from "@/lib/admin/types";
import {
  validateBadge,
  validateCategory,
  validateLesson,
  validateResource,
} from "@/lib/admin/validate-records";
import { parseAnalytics, wrongPercent } from "@/lib/analytics/parse";
import { badgeDraftSchema, lessonDraftSchema, statusChangeSchema } from "@/lib/validation/admin";

const text = (en: string, kn = "", hi = "") => ({ en, kn, hi });
const codes = (items: { code: string }[]) => items.map((i) => i.code);

const category = (over: Partial<CategoryDraft> = {}): CategoryDraft => ({
  slug: "otp-fraud",
  name: text("OTP fraud"),
  description: text("About OTPs"),
  icon: "lock",
  sortOrder: 1,
  active: true,
  ...over,
});
const lesson = (over: Partial<LessonDraft> = {}): LessonDraft => ({
  categoryId: "c1",
  slug: "never-share",
  title: text("Never share"),
  summary: text("Short"),
  body: text("## Body"),
  takeaways: emptyText(),
  difficulty: "beginner",
  minutes: 5,
  audience: ["general"],
  sortOrder: 0,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
  ...over,
});
const resource = (over: Partial<ResourceDraft> = {}): ResourceDraft => ({
  type: "helpline",
  name: text("Helpline"),
  description: text("Report fraud"),
  phone: "1930",
  websiteUrl: "",
  featured: false,
  verifiedOn: "2026-12-01",
  sortOrder: 0,
  status: "draft",
  reviewedBy: "",
  reviewedOn: "",
  ...over,
});
const badge = (over: Partial<BadgeDraft> = {}): BadgeDraft => ({
  code: "first_lesson",
  name: text("First"),
  description: text("Do one"),
  icon: "flag",
  ruleType: "lessons_completed",
  ruleValue: 1,
  categoryId: "",
  sortOrder: 0,
  active: true,
  ...over,
});

describe("validateCategory", () => {
  it("accepts a complete topic", () => expect(validateCategory(category())).toEqual([]));
  it("needs English name and description, a valid slug and a known icon", () => {
    const found = codes(
      validateCategory(
        category({ name: text("", "ಹೆಸರು"), description: text(""), slug: "Bad Slug", icon: "nope" }),
      ),
    );
    expect(found).toEqual(["needName", "needDescription", "needSlug", "invalid"]);
  });
  it("limits the order number", () => {
    expect(codes(validateCategory(category({ sortOrder: -1 })))).toEqual(["badOrder"]);
    expect(codes(validateCategory(category({ sortOrder: 1.5 })))).toEqual(["badOrder"]);
  });
});

describe("validateLesson", () => {
  it("accepts a draft without a reviewer", () => expect(validateLesson(lesson())).toEqual([]));
  it("needs English title, summary and text", () => {
    expect(
      codes(validateLesson(lesson({ title: text(""), summary: text(""), body: text("") }))),
    ).toEqual(["needTitle", "needSummary", "needBody"]);
  });
  it("does not allow takeaways in Kannada without English", () => {
    expect(codes(validateLesson(lesson({ takeaways: text("", "ಸಾರ") })))).toContain(
      "needEnglishFirst",
    );
  });
  it("refuses to publish without reviewer name and date, and allows it with both", () => {
    expect(codes(validateLesson(lesson({ status: "published" })))).toEqual(["needReview"]);
    expect(codes(validateLesson(lesson({ status: "published", reviewedBy: "Dr Rao" })))).toEqual([
      "needReview",
    ]);
    expect(
      validateLesson(
        lesson({ status: "published", reviewedBy: "Dr Rao", reviewedOn: "2026-12-10" }),
      ),
    ).toEqual([]);
  });
  it("lets pending_review and archived items be saved without a reviewer", () => {
    expect(validateLesson(lesson({ status: "pending_review" }))).toEqual([]);
    expect(validateLesson(lesson({ status: "archived" }))).toEqual([]);
  });
  it("checks minutes, audience, topic and date", () => {
    expect(codes(validateLesson(lesson({ minutes: 0, audience: [], categoryId: "" })))).toEqual([
      "needTopic",
      "badLessonMinutes",
      "needAudience",
    ]);
    expect(codes(validateLesson(lesson({ reviewedOn: "31/12/2026" })))).toEqual(["badDate"]);
  });
});

describe("validateResource", () => {
  it("accepts a phone-only or a website-only resource", () => {
    expect(validateResource(resource())).toEqual([]);
    expect(
      validateResource(resource({ phone: "", websiteUrl: "https://cybercrime.gov.in" })),
    ).toEqual([]);
  });
  it("needs a phone number or a website", () => {
    expect(codes(validateResource(resource({ phone: "  " })))).toEqual(["needContact"]);
  });
  it("only accepts https:// websites", () => {
    for (const url of ["http://example.com", "javascript:alert(1)", "example.com", "https://"]) {
      expect(codes(validateResource(resource({ websiteUrl: url })))).toEqual(["badWebsite"]);
    }
  });
  it("needs a valid check date and the reviewer to publish", () => {
    expect(codes(validateResource(resource({ verifiedOn: "" })))).toEqual(["badDate"]);
    expect(codes(validateResource(resource({ status: "published" })))).toEqual(["needReview"]);
  });
});

describe("validateBadge", () => {
  it("accepts a normal badge", () => expect(validateBadge(badge())).toEqual([]));
  it("restricts the code to lower-case letters, digits and underscores", () => {
    for (const code of ["", "Has Space", "UPPER", "dash-ed", "x".repeat(41)]) {
      expect(codes(validateBadge(badge({ code })))).toEqual(["badCode"]);
    }
  });
  it("needs a number for count rules and a topic for the topic rule", () => {
    expect(codes(validateBadge(badge({ ruleValue: 0 })))).toEqual(["badRuleValue"]);
    expect(codes(validateBadge(badge({ ruleType: "category_completed" })))).toEqual([
      "needRuleTopic",
    ]);
    expect(
      validateBadge(badge({ ruleType: "category_completed", categoryId: "c1", ruleValue: 0 })),
    ).toEqual([]);
  });
});

describe("database rows", () => {
  it("leaves out languages that are empty", () => {
    expect(categoryRow(category({ name: text("OTP", "ಒಟಿಪಿ") })).name).toEqual({
      en: "OTP",
      kn: "ಒಟಿಪಿ",
    });
  });
  it("stores empty optional text as null, and trims reviewer fields", () => {
    const row = lessonRow(lesson({ reviewedBy: "  ", reviewedOn: "" }));
    expect(row.key_takeaways).toBeNull();
    expect(row.reviewed_by).toBeNull();
    expect(row.reviewed_on).toBeNull();
    expect(row.estimated_minutes).toBe(5);
  });
  it("stores a blank phone or website as null", () => {
    const row = resourceRow(resource({ phone: " ", websiteUrl: "https://x.example " }));
    expect(row.phone).toBeNull();
    expect(row.website_url).toBe("https://x.example");
  });
  it("never sends a badge code when editing (codes cannot change)", () => {
    expect("code" in badgeRow(badge())).toBe(true);
    expect("code" in badgeRow(badge({ id: "11111111-1111-4111-8111-111111111111" }))).toBe(false);
  });
  it("a topic badge always means 'every lesson' and a count badge has no topic", () => {
    const topic = badgeRow(
      badge({ ruleType: "category_completed", categoryId: "c1", ruleValue: 9 }),
    );
    expect([topic.rule_value, topic.category_id]).toEqual([1, "c1"]);
    const count = badgeRow(badge({ ruleValue: 5, categoryId: "c1" }));
    expect([count.rule_value, count.category_id]).toEqual([5, null]);
  });
});

describe("request shapes", () => {
  const id = "11111111-1111-4111-8111-111111111111";
  it("only allows archive and restore on the four content tables", () => {
    expect(statusChangeSchema.safeParse({ kind: "lessons", id, status: "archived" }).success).toBe(
      true,
    );
    expect(statusChangeSchema.safeParse({ kind: "quizzes", id, status: "draft" }).success).toBe(
      true,
    );
    // restoring straight to "published" would skip the review step; other tables are not allowed
    expect(statusChangeSchema.safeParse({ kind: "lessons", id, status: "published" }).success).toBe(
      false,
    );
    expect(statusChangeSchema.safeParse({ kind: "profiles", id, status: "archived" }).success).toBe(
      false,
    );
    expect(
      statusChangeSchema.safeParse({ kind: "lessons", id: "x", status: "archived" }).success,
    ).toBe(false);
  });
  it("rejects unknown enum values and over-long text", () => {
    expect(lessonDraftSchema.safeParse({ ...lesson(), audience: ["alien"] }).success).toBe(false);
    expect(
      lessonDraftSchema.safeParse({ ...lesson(), body: text("x".repeat(40001)) }).success,
    ).toBe(false);
    expect(badgeDraftSchema.safeParse({ ...badge(), ruleType: "free_money" }).success).toBe(false);
    expect(badgeDraftSchema.safeParse(badge()).success).toBe(true);
  });
});

describe("mapSaveError", () => {
  it("explains a duplicate as a taken slug, or a taken badge code", () => {
    expect(mapSaveError({ code: "23505" })).toBe("slugTaken");
    expect(mapSaveError({ code: "23505" }, "codeTaken")).toBe("codeTaken");
  });
  it("turns the publish rule into 'needReview'", () => {
    expect(
      mapSaveError({
        code: "23514",
        message: 'violates check constraint "resources_published_requires_review"',
      }),
    ).toBe("needReview");
  });
});

describe("parseAnalytics", () => {
  it("copes with an empty or broken answer", () => {
    for (const raw of [null, undefined, "x", [], {}]) {
      const a = parseAnalytics(raw);
      expect(a.learners).toBe(0);
      expect(a.signups).toEqual([]);
      expect(a.pendingReview).toEqual({ lessons: 0, scenarios: 0, quizzes: 0, resources: 0 });
    }
  });
  it("reads numbers that arrive as text and keeps translated names", () => {
    const a = parseAnalytics({
      learners: "12",
      pending_review: { lessons: 2 },
      signups: [{ week: "2026-12-14", count: 3 }],
      completions: [{ name: { en: "OTP", kn: "ಒಟಿಪಿ" }, count: 4 }],
      quiz_scores: [{ title: { en: "Quiz" }, average: 72.5, attempts: 6 }],
      most_missed: [{ question: { en: "Q?" }, quiz: { en: "Quiz" }, wrong: 3, answers: 4 }],
    });
    expect(a.learners).toBe(12);
    expect(a.pendingReview.lessons).toBe(2);
    expect(a.completions[0].name.kn).toBe("ಒಟಿಪಿ");
    expect(a.quizScores[0]).toMatchObject({ average: 72.5, attempts: 6 });
    expect(wrongPercent(a.mostMissed[0].wrong, a.mostMissed[0].answers)).toBe(75);
  });
  it("never divides by zero", () => expect(wrongPercent(0, 0)).toBe(0));
});
