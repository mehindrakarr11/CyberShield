import { describe, expect, it } from "vitest";
import { formatDate } from "@/lib/i18n/date";
import {
  filterLessons,
  filterResources,
  groupByCategory,
  hasLessonFilters,
  neighbours,
  parseLessonFilters,
  parseResourceFilters,
} from "@/lib/learn/filter";
import type { LessonSummary, Resource } from "@/types/content";

const lesson = (over: Partial<LessonSummary> & { id: string }): LessonSummary => ({
  category_id: "c1",
  slug: over.id,
  title: { en: "Title" },
  summary: { en: "Summary" },
  difficulty: "beginner",
  estimated_minutes: 4,
  audience: ["general"],
  sort_order: 1,
  ...over,
});

const otp = lesson({
  id: "otp",
  title: { en: "Never share your OTP", kn: "ನಿಮ್ಮ OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ" },
  summary: { en: "A secret code" },
  audience: ["senior", "student"],
});
const collect = lesson({
  id: "collect",
  title: { en: "The fake payment request" },
  audience: ["general"],
});
const advanced = lesson({
  id: "adv",
  title: { en: "Fake websites" },
  difficulty: "intermediate",
  audience: ["student"],
});
const lessons = [otp, collect, advanced];

describe("parseLessonFilters", () => {
  it("accepts valid values and trims the search text", () => {
    expect(parseLessonFilters({ q: "  otp ", audience: "senior", difficulty: "beginner" })).toEqual(
      {
        q: "otp",
        audience: "senior",
        difficulty: "beginner",
      },
    );
  });
  it("ignores unexpected values", () => {
    const f = parseLessonFilters({ q: "   ", audience: "hacker", difficulty: ["x"] });
    expect(f).toEqual({ q: undefined, audience: undefined, difficulty: undefined });
    expect(hasLessonFilters(f)).toBe(false);
  });
  it("limits the length of the search text", () => {
    expect(parseLessonFilters({ q: "a".repeat(500) }).q).toHaveLength(100);
  });
});

describe("filterLessons", () => {
  it("finds lessons by English text, ignoring upper/lower case", () => {
    expect(filterLessons(lessons, { q: "OTP" }, "en").map((l) => l.id)).toEqual(["otp"]);
  });
  it("finds lessons by Kannada text when the page is in Kannada", () => {
    expect(filterLessons(lessons, { q: "ಯಾರಿಗೂ" }, "kn").map((l) => l.id)).toEqual(["otp"]);
  });
  it("still matches English words on a Kannada page", () => {
    expect(filterLessons(lessons, { q: "secret" }, "kn").map((l) => l.id)).toEqual(["otp"]);
  });
  it("filters by level", () => {
    expect(filterLessons(lessons, { difficulty: "intermediate" }, "en").map((l) => l.id)).toEqual([
      "adv",
    ]);
  });
  it("lessons for the general public always match an audience filter", () => {
    expect(filterLessons(lessons, { audience: "senior" }, "en").map((l) => l.id)).toEqual([
      "otp",
      "collect",
    ]);
  });
  it("combines filters (general lessons still match a student filter)", () => {
    expect(
      filterLessons(lessons, { q: "fake", audience: "student" }, "en").map((l) => l.id),
    ).toEqual(["collect", "adv"]);
  });
  it("returns everything when there are no filters", () => {
    expect(filterLessons(lessons, {}, "en")).toHaveLength(3);
  });
});

describe("lesson helpers", () => {
  it("finds the previous and next lesson", () => {
    expect(neighbours(lessons, "collect")).toEqual({ previous: otp, next: advanced });
    expect(neighbours(lessons, "otp").previous).toBeNull();
    expect(neighbours(lessons, "adv").next).toBeNull();
  });
  it("handles a lesson that is not in the list", () => {
    expect(neighbours(lessons, "zzz")).toEqual({ previous: null, next: null });
  });
  it("groups lessons by category", () => {
    const grouped = groupByCategory([otp, lesson({ id: "x", category_id: "c2" })]);
    expect(grouped.get("c1")).toHaveLength(1);
    expect(grouped.get("c2")).toHaveLength(1);
  });
});

describe("resources", () => {
  const res = (id: string, type: Resource["type"], name: string): Resource => ({
    id,
    type,
    name: { en: name },
    description: { en: "desc" },
    phone: null,
    website_url: "https://example.org",
    is_featured: false,
    last_verified_on: "2027-01-01",
    sort_order: 1,
  });
  const list = [res("1", "helpline", "National helpline"), res("2", "guide", "Safe banking guide")];

  it("filters by type and by search text", () => {
    expect(filterResources(list, { type: "guide" }, "en").map((r) => r.id)).toEqual(["2"]);
    expect(filterResources(list, { q: "national" }, "en").map((r) => r.id)).toEqual(["1"]);
  });
  it("ignores an unknown type", () => {
    expect(parseResourceFilters({ type: "nonsense" }).type).toBeUndefined();
  });
});

describe("formatDate", () => {
  it("formats dates in each language", () => {
    expect(formatDate("2027-01-12", "en")).toContain("2027");
    expect(formatDate("2027-01-12", "hi")).toContain("2027");
  });
  it("returns the original text for an invalid date", () => {
    expect(formatDate("not a date", "en")).toBe("not a date");
  });
});
