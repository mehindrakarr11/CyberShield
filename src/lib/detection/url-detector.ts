import { buildResult } from "./risk-score";
import { MAX_URL_LENGTH, type DetectionResult, type Indicator } from "./types";

// Checks the SHAPE of a web address. It never opens the address or contacts the site
// (that would let a visitor make our server call any address: "SSRF"). It is an indicator
// checker, not a phishing detector: a clean result does not prove a site is safe.

export const URL_INDICATORS = [
  "dangerous_scheme",
  "not_https",
  "embedded_credentials",
  "ip_address_host",
  "punycode_domain",
  "lookalike_brand",
  "brand_in_wrong_domain",
  "url_shortener",
  "suspicious_tld",
  "many_subdomains",
  "many_hyphens",
  "long_hostname",
  "sensitive_words",
  "unusual_port",
  "known_malicious",
] as const;
export type UrlIndicatorCode = (typeof URL_INDICATORS)[number];

export const URL_WEIGHTS: Record<UrlIndicatorCode, number> = {
  dangerous_scheme: 60,
  not_https: 15,
  embedded_credentials: 35,
  ip_address_host: 30,
  punycode_domain: 25,
  lookalike_brand: 25,
  brand_in_wrong_domain: 35,
  url_shortener: 20,
  suspicious_tld: 15,
  many_subdomains: 15,
  many_hyphens: 10,
  long_hostname: 10,
  sensitive_words: 15,
  unusual_port: 10,
  known_malicious: 100,
};

export type UrlAnalysis =
  | { valid: false; reason: "empty" | "too_long" | "invalid" }
  | { valid: true; host: string; href: string; result: DetectionResult };

/** Link shorteners hide where the link really goes. */
const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "ow.ly",
  "buff.ly",
  "tiny.cc",
  "rebrand.ly",
  "t.ly",
]);

/** Endings that are cheap or free to register and are often used for throw-away sites. */
const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "work",
  "loan",
  "icu",
  "buzz",
  "rest",
  "monster",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "zip",
  "mov",
  "cyou",
  "sbs",
  "cfd",
  "support",
  "country",
  "stream",
  "download",
]);

/** Words that scam pages put in addresses to look like a login or a reward. */
const SENSITIVE_WORDS = [
  "login",
  "signin",
  "verify",
  "verification",
  "secure",
  "update",
  "account",
  "kyc",
  "otp",
  "wallet",
  "reward",
  "bonus",
  "refund",
  "claim",
  "prize",
  "free",
  "gift",
  "lucky",
  "suspend",
  "unlock",
  "confirm",
];

/** Well-known names scammers imitate, with the real domains that belong to them. */
const BRANDS: Record<string, string[]> = {
  sbi: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "sbicard.com", "sbilife.co.in"],
  hdfc: ["hdfcbank.com", "hdfc.com", "hdfcbank.net", "hdfclife.com", "hdfcergo.com"],
  icici: ["icicibank.com", "icicidirect.com", "iciciprulife.com", "icicilombard.com"],
  axis: ["axisbank.com", "axismf.com"],
  kotak: ["kotak.com", "kotak.bank.in"],
  paytm: ["paytm.com", "paytmbank.com"],
  phonepe: ["phonepe.com"],
  gpay: ["pay.google.com", "google.com"],
  google: ["google.com", "google.co.in", "gstatic.com", "goo.gl", "withgoogle.com"],
  amazon: ["amazon.in", "amazon.com", "amazonaws.com", "amazon.co.uk"],
  flipkart: ["flipkart.com"],
  irctc: ["irctc.co.in"],
  aadhaar: ["uidai.gov.in"],
  uidai: ["uidai.gov.in"],
  incometax: ["incometax.gov.in", "incometaxindia.gov.in"],
  npci: ["npci.org.in"],
  whatsapp: ["whatsapp.com", "whatsapp.net", "wa.me"],
  microsoft: ["microsoft.com", "live.com", "office.com", "microsoftonline.com"],
  apple: ["apple.com", "icloud.com"],
  netflix: ["netflix.com"],
  facebook: ["facebook.com", "fb.com", "fb.me"],
  instagram: ["instagram.com"],
  paypal: ["paypal.com"],
};

/** What may follow a brand name inside one word of an address ("sbibank", "paytm24", "hdfcpay"). */
const BRAND_ENDINGS =
  "(?:bank|pay|online|india|care|support|kyc|secure|login|update|verify|rewards?|offers?|cashback|\\d*)";

/** Two-part endings, so "shop.example.co.in" is read as the site "example.co.in". */
const TWO_PART_SUFFIXES = new Set([
  "co.in",
  "org.in",
  "net.in",
  "gov.in",
  "nic.in",
  "ac.in",
  "edu.in",
  "res.in",
  "bank.in",
  "co.uk",
  "org.uk",
  "com.au",
  "co.nz",
  "com.br",
  "co.za",
]);

/** "mail.accounts.example.co.in" -> "example.co.in". An approximation of the "registered domain". */
export function registeredDomain(host: string): string {
  const labels = host.split(".");
  if (labels.length <= 2) return host;
  const last2 = labels.slice(-2).join(".");
  return TWO_PART_SUFFIXES.has(last2) ? labels.slice(-3).join(".") : last2;
}

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/** Undo common letter swaps ("paypa1", "g00gle", "rnicrosoft") so look-alikes can be compared. */
function unconfuse(text: string): string {
  return text
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/[01358]/g, (d) => ({ "0": "o", "1": "l", "3": "e", "5": "s", "8": "b" })[d] ?? d);
}

function belongsTo(site: string, official: string[]) {
  return official.some((d) => site === d || site.endsWith("." + d));
}

/** Turn what the visitor pasted into a URL object. "sbi-kyc.xyz/login" is accepted (https assumed). */
function parseInput(raw: string): URL | null {
  const text = raw.trim();
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) && !/^[^/]*:\d+(\/|$)/.test(text);
  const dangerous = /^(javascript|data|vbscript|file|blob):/i.test(text);
  try {
    return new URL(dangerous || withScheme ? text : `https://${text.replace(/^\/\//, "")}`);
  } catch {
    return null;
  }
}

export function analyzeUrl(raw: string): UrlAnalysis {
  const input = raw.trim();
  if (!input) return { valid: false, reason: "empty" };
  if (input.length > MAX_URL_LENGTH) return { valid: false, reason: "too_long" };
  if (/\s/.test(input)) return { valid: false, reason: "invalid" };

  const url = parseInput(input);
  if (!url) return { valid: false, reason: "invalid" };

  const found: Indicator[] = [];
  const add = (code: UrlIndicatorCode) => found.push({ code, weight: URL_WEIGHTS[code] });

  if (!["http:", "https:"].includes(url.protocol)) {
    // javascript:, data:, file: ... are not web addresses and can run code or read files
    add("dangerous_scheme");
    return { valid: true, host: url.protocol, href: "", result: buildResult("url", found) };
  }
  if (!url.hostname) return { valid: false, reason: "invalid" };

  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const labels = host.split(".");
  const isIp = IPV4.test(host) || host.startsWith("[");
  const site = registeredDomain(host);
  const tld = labels[labels.length - 1];

  if (url.protocol === "http:") add("not_https");
  if (url.username || url.password) add("embedded_credentials");
  if (url.port && !["80", "443"].includes(url.port)) add("unusual_port");

  if (isIp) {
    add("ip_address_host");
  } else {
    if (labels.some((l) => l.startsWith("xn--"))) add("punycode_domain");
    if (SHORTENERS.has(site)) add("url_shortener");
    if (RISKY_TLDS.has(tld)) add("suspicious_tld");
    if (labels.length - 1 >= 4) add("many_subdomains");
    if ((host.match(/-/g) ?? []).length >= 3) add("many_hyphens");
    if (host.length > 40) add("long_hostname");

    // Brand imitation: the name of a known brand is a word of the host name, but the site is
    // not one of that brand's own domains ("sbi-kyc-update.xyz", "paypa1-login.com").
    const isOfficial = Object.values(BRANDS).some((official) => belongsTo(site, official));
    if (!isOfficial) {
      const tokens = host.split(/[.-]/).filter(Boolean);
      let hit: "exact" | "lookalike" | null = null;
      for (const brand of Object.keys(BRANDS)) {
        const form = new RegExp(
          `^(?:(?:my|net|e|online|secure)${brand}|${brand}${BRAND_ENDINGS})$`,
        );
        if (tokens.some((t) => form.test(t))) hit = "exact";
        else if (!hit && tokens.some((t) => form.test(unconfuse(t)))) hit = "lookalike";
      }
      if (hit === "exact") add("brand_in_wrong_domain");
      if (hit === "lookalike") add("lookalike_brand");
    }

    // Words that make an address look like a login or a prize, in the host name or the path.
    const text = `${host}${decodeSafe(url.pathname)}`.toLowerCase();
    const words = SENSITIVE_WORDS.filter((w) => text.includes(w));
    if (words.length >= 2) add("sensitive_words");
  }

  return { valid: true, host, href: url.href, result: buildResult("url", found) };
}

function decodeSafe(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** Convenience wrapper used when a message contains links. */
export function detectURL(input: string): DetectionResult | null {
  const analysis = analyzeUrl(input);
  return analysis.valid ? analysis.result : null;
}
