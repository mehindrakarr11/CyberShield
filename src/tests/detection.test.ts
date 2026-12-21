import { describe, expect, it, beforeEach } from "vitest";
import { adviceFor } from "@/lib/detection/advice";
import { detectMessage, extractLinks } from "@/lib/detection/message-detector";
import { allowRequest, resetRateLimit } from "@/lib/detection/rate-limit";
import { redact } from "@/lib/detection/redact";
import { checkReputation } from "@/lib/detection/reputation";
import { buildResult, levelFor } from "@/lib/detection/risk-score";
import { MAX_MESSAGE_LENGTH, MAX_URL_LENGTH } from "@/lib/detection/types";
import { analyzeUrl, registeredDomain } from "@/lib/detection/url-detector";

const codes = (text: string) => detectMessage(text).indicators.map((i) => i.code);
function urlResult(input: string) {
  const a = analyzeUrl(input);
  if (!a.valid) throw new Error(`expected a valid link: ${input}`);
  return a.result;
}
const urlCodes = (input: string) => urlResult(input).indicators.map((i) => i.code);

describe("risk levels", () => {
  it("uses the thresholds 0-29 low, 30-59 medium, 60-100 high", () => {
    expect(levelFor(0)).toBe("low");
    expect(levelFor(29)).toBe("low");
    expect(levelFor(30)).toBe("medium");
    expect(levelFor(59)).toBe("medium");
    expect(levelFor(60)).toBe("high");
    expect(levelFor(100)).toBe("high");
  });

  it("adds weights, counts each sign once and never goes above 100", () => {
    const r = buildResult("message", [
      { code: "a", weight: 70 },
      { code: "a", weight: 70 },
      { code: "b", weight: 60 },
    ]);
    expect(r.score).toBe(100);
    expect(r.indicators).toHaveLength(2);
    expect(r.level).toBe("high");
  });

  it("lists the strongest warning sign first", () => {
    const r = buildResult("url", [
      { code: "weak", weight: 5 },
      { code: "strong", weight: 50 },
    ]);
    expect(r.indicators[0].code).toBe("strong");
  });
});

describe("message detector", () => {
  it("rates a normal greeting as low risk with no warning signs", () => {
    const r = detectMessage("Hi, how are you? See you at lunch tomorrow.");
    expect(r.level).toBe("low");
    expect(r.score).toBe(0);
    expect(r.indicators).toEqual([]);
  });

  it("flags the fake prize example as high risk", () => {
    const r = detectMessage(
      "Congratulations! You won ₹50,000. Claim your prize immediately. Click this link and enter your bank details.",
    );
    expect(r.level).toBe("high");
    expect(r.indicators.map((i) => i.code)).toEqual(
      expect.arrayContaining(["prize_offer", "urgency", "bank_details_request"]),
    );
  });

  it("flags an urgent OTP request as high risk", () => {
    const r = detectMessage("Urgent! Share your OTP now to keep your account active.");
    expect(r.level).toBe("high");
    expect(codes("Urgent! Share your OTP now")).toContain("otp_request");
  });

  it("does not flag a genuine OTP message that says NOT to share it", () => {
    const text = "482913 is your OTP for login. Do not share this OTP with anyone.";
    expect(codes(text)).not.toContain("otp_request");
    expect(detectMessage(text).level).toBe("low");
  });

  it("handles Hindi and Kannada warning signs", () => {
    expect(codes("तुरंत अपना ओटीपी शेयर करें")).toEqual(
      expect.arrayContaining(["otp_request", "urgency"]),
    );
    expect(codes("आपका ओटीपी 482913 है। इसे किसी के साथ शेयर न करें।")).not.toContain("otp_request");
    expect(codes("ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ. ತಕ್ಷಣ ಒಟಿಪಿ ಕಳುಹಿಸಿ")).toEqual(
      expect.arrayContaining(["prize_offer", "otp_request", "urgency"]),
    );
  });

  it("recognises threats, payment demands and remote-access apps", () => {
    expect(codes("Your account will be blocked today")).toContain("account_threat");
    expect(codes("Pay a small processing fee to receive it")).toContain("payment_request");
    expect(codes("Please install AnyDesk so we can help")).toContain("remote_access");
  });

  it("does not treat ordinary everyday wording as a warning sign", () => {
    expect(detectMessage("Please pay the fee at the accounts office").level).toBe("low");
    expect(detectMessage("I will send the money tonight").level).toBe("low");
    expect(detectMessage("Congratulations on your promotion!").score).toBeLessThan(30);
  });

  it("judges links inside a message with the link checker", () => {
    expect(codes("Details at https://www.vtu.ac.in")).toEqual(["link_present"]);
    expect(codes("Update now at http://sbi-kyc-update.top/login")).toContain("suspicious_link");
  });

  it("finds links with and without http and ignores e-mail addresses", () => {
    expect(extractLinks("see www.example.com and bit.ly/abc, mail me at a@b.com.")).toEqual(
      expect.arrayContaining(["www.example.com", "bit.ly/abc"]),
    );
    expect(extractLinks("mail me at name@example.com")).toEqual([]);
  });

  it("is not fooled by upper case", () => {
    expect(codes("URGENT: SHARE YOUR OTP")).toContain("otp_request");
  });

  it("is fast: 5,000 characters in well under a second", () => {
    const long = "hello there, this is a normal sentence. "
      .repeat(125)
      .slice(0, MAX_MESSAGE_LENGTH);
    const start = performance.now();
    detectMessage(long);
    expect(performance.now() - start).toBeLessThan(500);
  });

  it("does not hang on hostile repeated text", () => {
    const start = performance.now();
    detectMessage("share ".repeat(800) + "otp");
    detectMessage("a".repeat(MAX_MESSAGE_LENGTH));
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe("link detector", () => {
  it("rejects empty, over-long and malformed input", () => {
    expect(analyzeUrl("")).toEqual({ valid: false, reason: "empty" });
    expect(analyzeUrl("   ")).toEqual({ valid: false, reason: "empty" });
    expect(analyzeUrl("http://" + "a".repeat(MAX_URL_LENGTH))).toEqual({
      valid: false,
      reason: "too_long",
    });
    expect(analyzeUrl("not a url")).toEqual({ valid: false, reason: "invalid" });
    expect(analyzeUrl("http://")).toMatchObject({ valid: false });
  });

  it("rates a clean https address low", () => {
    const r = urlResult("https://www.vtu.ac.in");
    expect(r.level).toBe("low");
    expect(r.indicators).toEqual([]);
  });

  it("accepts an address typed without http", () => {
    expect(analyzeUrl("sbi-kyc-update.xyz/login")).toMatchObject({ valid: true });
  });

  it("flags the example address as medium risk", () => {
    const r = urlResult("http://example-login-verify.invalid");
    expect(r.level).toBe("medium");
    expect(r.indicators.map((i) => i.code)).toEqual(
      expect.arrayContaining(["not_https", "sensitive_words"]),
    );
  });

  it("flags http, credentials, IP addresses, odd ports and punycode", () => {
    expect(urlCodes("http://example.com")).toContain("not_https");
    expect(urlCodes("https://user:pass@example.com")).toContain("embedded_credentials");
    expect(urlCodes("https://203.0.113.9/login")).toContain("ip_address_host");
    expect(urlCodes("https://example.com:8443/")).toContain("unusual_port");
    expect(urlCodes("https://xn--pple-43d.com/")).toContain("punycode_domain");
  });

  it("flags shorteners and risky endings", () => {
    expect(urlCodes("https://bit.ly/3abc")).toContain("url_shortener");
    expect(urlCodes("https://something.xyz")).toContain("suspicious_tld");
  });

  it("treats script and file addresses as dangerous", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,<b>x</b>", "file:///etc/passwd"]) {
      expect(urlResult(bad).indicators.map((i) => i.code)).toEqual(["dangerous_scheme"]);
      expect(urlResult(bad).level).toBe("high");
    }
  });

  it("flags a brand name on a site that is not the brand's", () => {
    expect(urlCodes("https://sbi-kyc-update.top")).toContain("brand_in_wrong_domain");
    expect(urlCodes("https://www.amazon.in.account-verify.work")).toContain(
      "brand_in_wrong_domain",
    );
    expect(urlCodes("https://paypa1-login.com")).toContain("lookalike_brand");
  });

  it("does not flag the real sites of those brands", () => {
    for (const ok of [
      "https://www.sbi.co.in",
      "https://onlinesbi.sbi",
      "https://www.amazon.in/gp/help",
      "https://accounts.google.com/signin",
      "https://www.hdfcbank.com",
    ]) {
      expect(urlResult(ok).level).toBe("low");
    }
  });

  it("does not mistake ordinary words that contain a brand name", () => {
    expect(urlCodes("https://www.taxisbangalore.com")).not.toContain("brand_in_wrong_domain");
    expect(urlCodes("https://www.pineapplefarm.com")).not.toContain("brand_in_wrong_domain");
  });

  it("finds the registered domain, including two-part endings", () => {
    expect(registeredDomain("mail.accounts.example.co.in")).toBe("example.co.in");
    expect(registeredDomain("a.b.example.com")).toBe("example.com");
    expect(registeredDomain("example.com")).toBe("example.com");
  });
});

describe("known-bad link lookup (optional service)", () => {
  const ok = (body: unknown, status = 200) =>
    (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;

  it("reports a match as malicious", async () => {
    expect(await checkReputation("http://bad.example", ok({ matches: [{}] }), "key")).toBe(
      "malicious",
    );
  });
  it("reports no match as not listed", async () => {
    expect(await checkReputation("https://fine.example", ok({}), "key")).toBe("not_listed");
  });
  it("does nothing without a key", async () => {
    let called = false;
    const spy = (async () => {
      called = true;
      return new Response("{}");
    }) as typeof fetch;
    expect(await checkReputation("https://x.example", spy, undefined)).toBe("unavailable");
    expect(called).toBe(false);
  });
  it("fails safe when the service errors or is unreachable", async () => {
    expect(await checkReputation("https://x.example", ok({}, 500), "key")).toBe("unavailable");
    const down = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect(await checkReputation("https://x.example", down, "key")).toBe("unavailable");
  });
  it("sends the address to the service, not to the address itself", async () => {
    let target = "";
    const spy = (async (url: string) => {
      target = url;
      return new Response("{}");
    }) as unknown as typeof fetch;
    await checkReputation("http://victim.internal/admin", spy, "key");
    expect(target.startsWith("https://safebrowsing.googleapis.com/")).toBe(true);
    expect(target).not.toContain("victim.internal");
  });
});

describe("advice", () => {
  it("gives tips that match the warning signs and the level", () => {
    const high = detectMessage("Urgent! Share your OTP and click http://sbi-kyc.top/login");
    const tips = adviceFor(high.indicators, high.level);
    expect(tips).toEqual(expect.arrayContaining(["keep_otp_private", "report_cybercrime"]));
    expect(adviceFor([], "low")).toEqual(["looks_ok_but_careful"]);
  });
});

describe("redact", () => {
  it("removes phone numbers, long numbers, e-mail and UPI ids", () => {
    const out = redact(
      "Call +91 98765 43210 or mail ravi.k@example.com, pay ravi@okbank, card 4111 1111 1111 1111",
    );
    expect(out).not.toMatch(/9876|ravi\.k|ravi@|4111/);
    expect(out).toContain("[number removed]");
    expect(out).toContain("[email removed]");
    expect(out).toContain("[upi id removed]");
  });
  it("keeps ordinary text", () => {
    expect(redact("They asked for money on 5 March")).toBe("They asked for money on 5 March");
  });
});

describe("rate limit", () => {
  beforeEach(resetRateLimit);
  it("allows the limit and then refuses until the window passes", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(allowRequest("a", { limit: 3, now: t })).toBe(true);
    expect(allowRequest("a", { limit: 3, now: t + 1 })).toBe(false);
    expect(allowRequest("b", { limit: 3, now: t + 1 })).toBe(true);
    expect(allowRequest("a", { limit: 3, now: t + 61_000 })).toBe(true);
  });
});
