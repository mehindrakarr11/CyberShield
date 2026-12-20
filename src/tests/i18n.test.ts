import { describe, expect, it } from "vitest";
import { hasLocale, splitLocale, switchLocalePath } from "@/lib/i18n/config";
import { format } from "@/lib/i18n/format";
import { localized, translationStatus } from "@/lib/i18n/localized";

const field = { en: "Never share your OTP", kn: "ನಿಮ್ಮ OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ" };

describe("localized (translation fallback)", () => {
  it("returns the requested language when it exists", () => {
    expect(localized(field, "kn")).toEqual({ text: field.kn, isFallback: false });
  });
  it("falls back to English and says so when a translation is missing", () => {
    expect(localized(field, "hi")).toEqual({ text: field.en, isFallback: true });
  });
  it("treats blank text as missing", () => {
    expect(localized({ en: "Hello", hi: "   " }, "hi")).toEqual({
      text: "Hello",
      isFallback: true,
    });
  });
  it("English is never reported as a fallback", () => {
    expect(localized(field, "en").isFallback).toBe(false);
  });
  it("never throws on bad data", () => {
    expect(localized(null, "kn")).toEqual({ text: "", isFallback: false });
    expect(localized("text", "kn").text).toBe("");
  });
  it("reports which translations are complete", () => {
    expect(translationStatus(field)).toEqual({ en: true, kn: true, hi: false });
  });
});

describe("language in the address", () => {
  it("recognises the three supported languages only", () => {
    expect(hasLocale("kn")).toBe(true);
    expect(hasLocale("fr")).toBe(false);
  });
  it("splits a path into language and the rest", () => {
    expect(splitLocale("/kn/learn/x")).toEqual({ locale: "kn", rest: "/learn/x" });
    expect(splitLocale("/learn")).toEqual({ locale: null, rest: "/learn" });
  });
  it("switches language but keeps the page", () => {
    expect(switchLocalePath("/kn/learn/x", "hi")).toBe("/hi/learn/x");
    expect(switchLocalePath("/en", "kn")).toBe("/kn");
  });
});

describe("format", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(format("Welcome, {name}", { name: "Asha" })).toBe("Welcome, Asha");
    expect(format("Hi {who}", {})).toBe("Hi {who}");
  });
});
