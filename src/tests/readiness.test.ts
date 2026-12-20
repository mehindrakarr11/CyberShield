import { describe, expect, it } from "vitest";
import {
  calcReadiness,
  contentTargets,
  type ContentKind,
  type ReadinessItem,
} from "@/lib/readiness/calc";

const text = (en: string, kn = "", hi = "") => ({ en, kn, hi });

let n = 0;
const item = (kind: ContentKind, over: Partial<ReadinessItem> = {}): ReadinessItem => ({
  kind,
  id: `id${++n}`,
  title: { en: `Item ${n}` },
  fields: [{ text: text("a", "ಅ", "अ") }, { text: text("b", "ಬ", "ब") }],
  hasReviewer: true,
  ...over,
});
const many = (kind: ContentKind, count: number, over: Partial<ReadinessItem> = {}) =>
  Array.from({ length: count }, () => item(kind, over));

describe("calcReadiness: targets", () => {
  it("counts published items per kind against the Phase 7 targets", () => {
    const r = calcReadiness([
      ...many("lessons", 12),
      ...many("quizzes", 5),
      ...many("resources", 8),
    ]);
    expect(r.counts.lessons).toEqual({ published: 12, target: 12, met: true });
    expect(r.counts.quizzes).toEqual({ published: 5, target: 6, met: false });
    expect(r.counts.resources.met).toBe(true);
    expect(r.counts.categories).toEqual({ published: 0, target: 6, met: false });
  });
  it("uses the targets from the plan (6 / 12 / 6 / 6 / 8)", () => {
    expect(contentTargets).toEqual({
      categories: 6,
      lessons: 12,
      scenarios: 6,
      quizzes: 6,
      resources: 8,
    });
  });
});

describe("calcReadiness: translation coverage", () => {
  it("is 0% and not met when nothing is published (no divide by zero)", () => {
    const r = calcReadiness([]);
    expect(r.coverage.kn).toEqual({ complete: 0, total: 0, percent: 0, met: false });
    expect(r.todo).toEqual([]);
  });
  it("counts an item as complete only when EVERY field is written in that language", () => {
    const partial = item("lessons", {
      fields: [{ text: text("a", "ಅ", "अ") }, { text: text("b", "ಬ", "") }],
    });
    const r = calcReadiness([partial, item("lessons")]);
    expect(r.coverage.en.percent).toBe(100);
    expect(r.coverage.kn.percent).toBe(100);
    expect(r.coverage.hi).toMatchObject({ complete: 1, total: 2, percent: 50, met: false });
    expect(r.todo).toHaveLength(1);
    expect(r.todo[0].missing).toEqual(["hi"]);
  });
  it("meets the 80% target at exactly 80%", () => {
    const gap = { fields: [{ text: text("a", "", "अ") }] };
    const r = calcReadiness([...many("lessons", 8), ...many("lessons", 2, gap)]);
    expect(r.coverage.kn).toMatchObject({ percent: 80, met: true });
    expect(r.coverage.hi.percent).toBe(100);
  });
  it("ignores optional fields that are empty in English", () => {
    const r = calcReadiness([
      item("lessons", {
        fields: [{ text: text("a", "ಅ", "अ") }, { text: text(""), optional: true }],
      }),
    ]);
    expect(r.todo).toEqual([]);
    // ...but an optional field written in English must be translated too
    const r2 = calcReadiness([
      item("lessons", {
        fields: [{ text: text("a", "ಅ", "अ") }, { text: text("tip"), optional: true }],
      }),
    ]);
    expect(r2.todo[0].missing).toEqual(["kn", "hi"]);
  });
});

describe("calcReadiness: reviewer details", () => {
  it("lists published items without a reviewer", () => {
    const bad = item("resources", { hasReviewer: false });
    const r = calcReadiness([item("resources"), bad]);
    expect(r.missingReviewer).toEqual([bad]);
  });
  it("is empty when everyone has one", () => {
    expect(calcReadiness(many("lessons", 3)).missingReviewer).toEqual([]);
  });
});
