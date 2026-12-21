import type { Indicator, RiskLevel } from "./types";

// Which safety tips to show. Each tip is a code that the page turns into a sentence.

export const ADVICE_CODES = [
  "keep_otp_private",
  "dont_share_details",
  "dont_click_link",
  "dont_pay",
  "dont_install",
  "verify_official",
  "dont_rush",
  "report_cybercrime",
  "looks_ok_but_careful",
] as const;
export type AdviceCode = (typeof ADVICE_CODES)[number];

const BY_INDICATOR: Record<string, AdviceCode[]> = {
  otp_request: ["keep_otp_private"],
  bank_details_request: ["dont_share_details"],
  prize_offer: ["dont_pay", "verify_official"],
  urgency: ["dont_rush"],
  account_threat: ["verify_official"],
  payment_request: ["dont_pay"],
  remote_access: ["dont_install"],
  authority_impersonation: ["verify_official"],
  secrecy: ["dont_rush"],
  easy_money: ["dont_pay"],
  suspicious_link: ["dont_click_link"],
  link_present: ["dont_click_link"],
  // links
  dangerous_scheme: ["dont_click_link"],
  not_https: ["dont_share_details"],
  embedded_credentials: ["dont_click_link"],
  ip_address_host: ["dont_click_link"],
  punycode_domain: ["dont_click_link"],
  lookalike_brand: ["verify_official"],
  brand_in_wrong_domain: ["verify_official"],
  url_shortener: ["dont_click_link"],
  known_malicious: ["dont_click_link", "report_cybercrime"],
};

/** Tips for a result: the ones its warning signs call for, plus a closing tip for the level. */
export function adviceFor(indicators: Indicator[], level: RiskLevel): AdviceCode[] {
  const tips = new Set<AdviceCode>();
  for (const i of indicators) for (const tip of BY_INDICATOR[i.code] ?? []) tips.add(tip);
  if (level === "high") tips.add("report_cybercrime");
  if (level === "low") tips.add("looks_ok_but_careful");
  return [...tips];
}
