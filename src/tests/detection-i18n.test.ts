import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import hi from "../../messages/hi.json";
import kn from "../../messages/kn.json";
import { ADVICE_CODES } from "@/lib/detection/advice";
import { MESSAGE_INDICATORS } from "@/lib/detection/message-detector";
import { parseDetectionStats } from "@/lib/queries/detection";
import { URL_INDICATORS } from "@/lib/detection/url-detector";
import { reportStatuses, reportTypes } from "@/lib/validation/detection";

const languages = { en, kn, hi } as const;

describe("every warning sign and tip can be shown in all three languages", () => {
  for (const [name, dict] of Object.entries(languages)) {
    it(`${name}: a sentence exists for every indicator code`, () => {
      const text = dict.detect.indicators as Record<string, string>;
      for (const code of [...MESSAGE_INDICATORS, ...URL_INDICATORS]) {
        expect(text[code], `${name} indicator ${code}`).toBeTruthy();
      }
    });
    it(`${name}: a sentence exists for every advice code`, () => {
      const text = dict.detect.advice as Record<string, string>;
      for (const code of ADVICE_CODES) expect(text[code], `${name} advice ${code}`).toBeTruthy();
    });
    it(`${name}: report types and statuses have names`, () => {
      const d = dict.detect;
      const types = {
        sms: d.typeSms,
        whatsapp: d.typeWhatsapp,
        email: d.typeEmail,
        website: d.typeWebsite,
        call: d.typeCall,
        other: d.typeOther,
      };
      const statuses = {
        new: d.statusNew,
        reviewing: d.statusReviewing,
        resolved: d.statusResolved,
        dismissed: d.statusDismissed,
      };
      for (const t of reportTypes) expect(types[t]).toBeTruthy();
      for (const s of reportStatuses) expect(statuses[s]).toBeTruthy();
    });
  }

  it("has no indicator text without a matching code (no stale entries)", () => {
    const known = new Set<string>([...MESSAGE_INDICATORS, ...URL_INDICATORS]);
    for (const code of Object.keys(en.detect.indicators)) expect(known.has(code)).toBe(true);
    const tips = new Set<string>(ADVICE_CODES);
    for (const code of Object.keys(en.detect.advice)) expect(tips.has(code)).toBe(true);
  });

  it("states that the score is not a probability, in every language", () => {
    for (const dict of Object.values(languages)) {
      expect(dict.detect.disclaimer.length).toBeGreaterThan(20);
      expect(dict.detect.limitsText.length).toBeGreaterThan(20);
    }
  });
});

describe("detection statistics from the database", () => {
  it("turns the JSON answer into numbers", () => {
    const s = parseDetectionStats({
      scans_total: 5,
      scans_30_days: "3",
      by_type: { message: 4, url: 1 },
      by_level: { low: 1, medium: 1, high: 3 },
      reports: { new: 2, reviewing: 1, resolved: 0, dismissed: 0 },
      feedback: { helpful: 2, too_high: 1, too_low: 0 },
    });
    expect(s.scansTotal).toBe(5);
    expect(s.scans30Days).toBe(3);
    expect(s.byLevel.high).toBe(3);
    expect(s.feedback.tooHigh).toBe(1);
  });
  it("never crashes on a missing or odd answer", () => {
    for (const bad of [null, undefined, "x", [], { by_level: 3 }]) {
      expect(parseDetectionStats(bad).scansTotal).toBe(0);
      expect(parseDetectionStats(bad).byLevel).toEqual({ low: 0, medium: 0, high: 0 });
    }
  });
});
