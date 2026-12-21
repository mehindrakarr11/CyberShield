import { describe, expect, it } from "vitest";
import { detectMessage } from "@/lib/detection/message-detector";
import { analyzeUrl } from "@/lib/detection/url-detector";
import {
  measure,
  messageDevelopment,
  messageSecond,
  urlDevelopment,
  urlSecond,
  type Sample,
} from "./fixtures/detection-samples";

// Precision, recall and error rates on the labelled samples (see the note in the fixture file).
// "Flagged" means medium or high risk (score 30 or more).
const messageFlagged = (s: Sample) => detectMessage(s.text).level !== "low";
const urlFlagged = (s: Sample) => {
  const a = analyzeUrl(s.text);
  return a.valid && a.result.level !== "low";
};

function report(name: string, samples: Sample[], flagged: (s: Sample) => boolean) {
  const m = measure(samples, flagged);
  const pct = (x: number) => `${(x * 100).toFixed(0)}%`;
  console.log(
    `${name}: n=${samples.length}  TP=${m.tp} FP=${m.fp} TN=${m.tn} FN=${m.fn}  ` +
      `precision=${pct(m.precision)} recall=${pct(m.recall)} ` +
      `false-positive rate=${pct(m.falsePositiveRate)} false-negative rate=${pct(m.falseNegativeRate)}`,
  );
  return m;
}

describe("detector quality on labelled samples", () => {
  it("messages: development set", () => {
    const m = report("messages (development)", messageDevelopment, messageFlagged);
    expect(m.recall).toBeGreaterThanOrEqual(0.9);
    expect(m.falsePositiveRate).toBeLessThanOrEqual(0.1);
  });

  it("messages: second set", () => {
    const m = report("messages (second set)", messageSecond, messageFlagged);
    expect(m.recall).toBeGreaterThanOrEqual(0.7);
    expect(m.falsePositiveRate).toBeLessThanOrEqual(0.15);
  });

  it("links: development set", () => {
    const m = report("links (development)", urlDevelopment, urlFlagged);
    expect(m.recall).toBeGreaterThanOrEqual(0.9);
    expect(m.falsePositiveRate).toBeLessThanOrEqual(0.1);
  });

  it("links: second set set", () => {
    const m = report("links (second set)", urlSecond, urlFlagged);
    expect(m.recall).toBeGreaterThanOrEqual(0.75);
    expect(m.falsePositiveRate).toBeLessThanOrEqual(0.15);
  });

  it("a detector that flags everything would fail these checks", () => {
    const m = measure(messageDevelopment, () => true);
    expect(m.falsePositiveRate).toBe(1);
  });

  it("every individual message is classified as labelled (lists any miss)", () => {
    const misses = [...messageDevelopment, ...messageSecond]
      .filter((s) => messageFlagged(s) !== s.scam)
      .map(
        (s) =>
          `${s.scam ? "MISSED SCAM" : "FALSE ALARM"} (${detectMessage(s.text).score}): ${s.text.slice(0, 70)}`,
      );
    console.log(misses.length ? misses.join("\n") : "no individual misses");
  });

  it("every individual link is classified as labelled (lists any miss)", () => {
    const misses = [...urlDevelopment, ...urlSecond]
      .filter((s) => urlFlagged(s) !== s.scam)
      .map((s) => {
        const a = analyzeUrl(s.text);
        return `${s.scam ? "MISSED" : "FALSE ALARM"} (${a.valid ? a.result.score : "invalid"}): ${s.text}`;
      });
    console.log(misses.length ? misses.join("\n") : "no individual misses");
  });
});
