import { buildResult } from "./risk-score";
import { analyzeUrl } from "./url-detector";
import type { DetectionResult, Indicator } from "./types";

// Rule-based scam message checker (Stage 1). It looks for the warning signs that Indian
// bank, police and consumer-safety advice names again and again: asking for an OTP or card
// details, urgency, threats about an account, fake prizes, payment demands, remote-access
// apps and suspicious links. Phrases are matched in English, Hindi and Kannada.
//
// It returns warning-sign CODES with weights; the page turns them into sentences.
// A high score means "many warning signs", never "this is certainly a scam".

export const MESSAGE_INDICATORS = [
  "otp_request",
  "bank_details_request",
  "prize_offer",
  "urgency",
  "account_threat",
  "payment_request",
  "remote_access",
  "authority_impersonation",
  "secrecy",
  "easy_money",
  "suspicious_link",
  "link_present",
] as const;
export type MessageIndicatorCode = (typeof MESSAGE_INDICATORS)[number];

export const MESSAGE_WEIGHTS: Record<MessageIndicatorCode, number> = {
  otp_request: 45,
  bank_details_request: 30,
  prize_offer: 25,
  urgency: 15,
  account_threat: 25,
  payment_request: 30,
  remote_access: 35,
  authority_impersonation: 15,
  secrecy: 15,
  easy_money: 30,
  suspicious_link: 25,
  link_present: 10,
};

// Notes on the patterns below:
//  - They run on lower-case text. \b does not work for Hindi or Kannada letters, so the
//    Indian-language words are plain substrings.
//  - Some patterns are "asks": they only count when nothing like "do not" or "never" comes
//    just before them. That keeps a genuine bank message ("Do not share this OTP with
//    anyone") from being flagged as a request for the OTP.

/** Words that turn an "ask" into a warning ("do not share", "never send"). */
const NEGATION =
  /(do not|don't|dont|never|not to|no one|nobody|should not|न करें|न बताएं|न दें|मत |ಬೇಡಿ|ಹಂಚಿಕೊಳ್ಳಬೇಡ)/;

const ASK =
  "(?:share|send|tell|give|enter|provide|reply|submit|forward|read out|bhej|bata|batao|dijiye|do)";

const ASKS: Partial<Record<MessageIndicatorCode, RegExp[]>> = {
  otp_request: [
    new RegExp(
      `\\b${ASK}\\b[^.!?\\n]{0,30}\\b(otp|one[- ]time (?:password|pin|code)|verification code|security code|mpin|upi pin)`,
      "g",
    ),
    new RegExp(`\\b(otp|verification code|mpin|upi pin)\\b[^.!?\\n]{0,25}\\b${ASK}\\b`, "g"),
    /(ओटीपी|ओ\.टी\.पी|ಒಟಿಪಿ)[^.!?\n]{0,25}(शेयर|बताएं|बताइए|भेजें|भेजिए|साझा|ಹಂಚಿಕೊಳ್ಳಿ|ಕಳುಹಿಸಿ|ತಿಳಿಸಿ|ನೀಡಿ)/g,
    /(शेयर|बताएं|बताइए|भेजें|साझा|ಹಂಚಿಕೊಳ್ಳಿ|ಕಳುಹಿಸಿ|ತಿಳಿಸಿ|ನೀಡಿ)[^.!?\n]{0,25}(ओटीपी|ಒಟಿಪಿ)/g,
  ],
  bank_details_request: [
    new RegExp(
      `\\b${ASK}\\b[^.!?\\n]{0,30}\\b(bank details|account (?:number|no)|card (?:number|no|details)|cvv|atm pin|debit card|credit card|aadhaar|aadhar|pan (?:card|number)|password|net ?banking|login details|bank account)`,
      "g",
    ),
    /\b(enter|fill|update)\b[^.!?\n]{0,20}\b(bank details|card details|account details|banking details)/g,
    /(बैंक विवरण|कार्ड नंबर|खाता संख्या|खाता नंबर|आधार नंबर|पासवर्ड|सीवीवी|ಬ್ಯಾಂಕ್ ವಿವರ|ಕಾರ್ಡ್ ಸಂಖ್ಯೆ|ಖಾತೆ ಸಂಖ್ಯೆ|ಆಧಾರ್ ಸಂಖ್ಯೆ|ಪಾಸ್)[^.!?\n]{0,25}(दर्ज|डालें|भेजें|बताएं|शेयर|अपडेट|ನಮೂದಿಸಿ|ಕಳುಹಿಸಿ|ತಿಳಿಸಿ|ನವೀಕರಿಸಿ|ನೀಡಿ)/g,
    /(दर्ज करें|डालें|ನಮೂದಿಸಿ)[^.!?\n]{0,25}(बैंक विवरण|कार्ड नंबर|खाता|ಬ್ಯಾಂಕ್ ವಿವರ|ಕಾರ್ಡ್|ಖಾತೆ)/g,
  ],
  remote_access: [
    /\b(anydesk|any desk|teamviewer|team viewer|quicksupport|quick support|rustdesk|airdroid|screen ?share)\b/g,
    /\b(install|download)\b[^.!?\n]{0,30}\b(apk|app|application|software)\b/g,
    /\.apk\b/g,
  ],
};

/** Warning signs that are present whenever one of their phrases appears. */
const SIMPLE: Partial<Record<MessageIndicatorCode, RegExp[]>> = {
  prize_offer: [
    /\b(you (?:have )?won|you are (?:the )?(?:lucky )?winner|lucky draw|lottery|jackpot|prize money|won a prize|claim your (?:prize|reward|gift|cashback)|free gift|cashback of|congratulations)\b/g,
    /(बधाई हो|आपने जीता|आप जीत|लॉटरी|इनाम|पुरस्कार|ಅಭಿನಂದನೆ|ಬಹುಮಾನ|ಲಾಟರಿ|ಗೆದ್ದಿದ್ದೀರಿ|ಗೆದ್ದಿರುವಿರಿ)/g,
  ],
  urgency: [
    /\b(urgent|urgently|immediately|right now|asap|last chance|act now|hurry|expires? (?:today|soon|in)|within \d+ ?(?:hours?|hrs?|minutes?|mins?)|today only|final (?:notice|warning)|before midnight)\b/g,
    /(तुरंत|अभी|जल्दी|आज ही|अंतिम चेतावनी|24 घंटे|ತಕ್ಷಣ|ಈಗಲೇ|ತುರ್ತು|ಇಂದೇ|24 ಗಂಟೆ)/g,
  ],
  account_threat: [
    /\b(account (?:will be |has been |is |was )?(?:blocked|suspended|closed|frozen|deactivated|locked|restricted)|(?:kyc|pan|aadhaar|aadhar)[^.!?\n]{0,30}(?:expired|expire|pending|incomplete|not updated|update (?:now|immediately|today))|update (?:your )?kyc|sim (?:card )?(?:will be )?(?:blocked|deactivated|disconnected)|(?:electricity|power) (?:will be )?disconnect|legal action|arrest warrant|you will be arrested|case (?:has been )?(?:filed|registered) against you|card (?:has been )?blocked)\b/g,
    /(खाता बंद|खाता ब्लॉक|खाता निलंबित|केवाईसी|सिम बंद|बिजली कनेक्शन कट|कानूनी कार्रवाई|गिरफ्तार|ಖಾತೆ ನಿರ್ಬಂಧ|ಖಾತೆ ಬ್ಲಾಕ್|ಖಾತೆ ಸ್ಥಗಿತ|ಕೆವೈಸಿ|ಸಿಮ್ ಬ್ಲಾಕ್|ಬಂಧನ)/g,
  ],
  payment_request: [
    /\b(send money|transfer (?:the )?(?:money|amount|funds)|pay (?:a |the )?(?:small |processing |registration |clearance |customs |delivery |advance |release )(?:fee|fees|charge|charges|deposit|amount)|(?:processing|registration|clearance|customs|release|advance) (?:fee|fees|charge|charges|deposit)|refundable deposit|gift cards?|approve (?:the )?(?:upi )?(?:collect|payment) request|accept (?:the )?(?:collect|payment) request|scan (?:this )?(?:qr|code) to receive|pay via upi to)\b/g,
    /(पैसे भेजें|राशि भेजें|शुल्क जमा|रजिस्ट्रेशन फीस|प्रोसेसिंग फीस|ಹಣ ಕಳುಹಿಸಿ|ಶುಲ್ಕ ಪಾವತಿ|ಹಣ ಜಮಾ|ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ)/g,
  ],
  authority_impersonation: [
    /\b(cbi|ed officer|enforcement directorate|cyber ?crime (?:branch|police|department)|police (?:officer|department|station)|customs (?:officer|department)|narcotics|trai\b|rbi (?:officer|official|has)|income tax (?:department|officer)|bank (?:officer|manager|executive|representative)|customer care executive|courier (?:company|service)|fedex|your parcel|parcel (?:contains|is held|has been seized))\b/g,
    /(सीबीआई|पुलिस विभाग|साइबर क्राइम|कस्टम|आयकर विभाग|बैंक अधिकारी|ಸಿಬಿಐ|ಪೊಲೀಸ್|ಸೈಬರ್ ಕ್ರೈಮ್|ಕಸ್ಟಮ್ಸ್|ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ)/g,
  ],
  secrecy: [
    /\b(do not tell anyone|don't tell anyone|dont tell anyone|keep (?:this|it) (?:a )?(?:secret|confidential)|do not (?:inform|disclose|discuss)|don't (?:inform|disclose|discuss)|tell no one|confidential matter|do not disconnect the call)\b/g,
    /(किसी को न बताएं|किसी को मत बताना|गोपनीय रखें|ಯಾರಿಗೂ ಹೇಳಬೇಡಿ|ಗೌಪ್ಯವಾಗಿ ಇರಿಸಿ)/g,
  ],
  easy_money: [
    /\b(guaranteed (?:returns?|profit|income)|double your (?:money|investment)|risk[- ]free (?:returns?|profit)|earn (?:rs\.?|₹|inr)?\s?\d[\d,]*\s?(?:per|a|\/)\s?(?:day|week|hour)|work from home[^.!?\n]{0,40}earn|part[- ]time job[^.!?\n]{0,40}(?:earn|salary|income)|daily income|easy money|like (?:and|&) (?:subscribe|share)[^.!?\n]{0,30}earn|crypto (?:giveaway|investment) (?:offer|opportunity)|join (?:my|our) (?:vip|telegram) (?:group|channel))\b/g,
    /(गारंटीड रिटर्न|घर बैठे कमाएं|रोज कमाएं|दोगुना पैसा|ಖಚಿತ ಲಾಭ|ಮನೆಯಿಂದಲೇ ಗಳಿಸಿ|ದಿನಕ್ಕೆ ಗಳಿಸಿ)/g,
  ],
};

/** True when at least one match of the patterns is not cancelled by a "do not ..." just before it. */
function matches(text: string, patterns: RegExp[], checkNegation: boolean): boolean {
  for (const pattern of patterns) {
    for (const m of text.matchAll(pattern)) {
      const start = m.index ?? 0;
      const around = text.slice(Math.max(0, start - 20), start + m[0].length);
      if (!checkNegation || !NEGATION.test(around)) return true;
    }
  }
  return false;
}

/** Web addresses written in the message (with or without "http"). */
export function extractLinks(text: string): string[] {
  const found =
    text.match(
      /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+|(?<![@\w.-])[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|net|org|co|xyz|top|click|link|info|online|site|shop|club|live|icu|me|ly|gl|app|apk|support|work|loan|cc|tk|ml)(?:\/[^\s<>"')\]]*)?/gi,
    ) ?? [];
  // trim trailing punctuation, drop things that look like e-mail addresses
  return [...new Set(found.map((l) => l.replace(/[.,;:!?]+$/, "")))].filter(
    (l) => !l.includes("@") && l.length > 3,
  );
}

export function detectMessage(message: string): DetectionResult {
  const text = message.toLowerCase();
  const found: Indicator[] = [];
  const add = (code: MessageIndicatorCode) => found.push({ code, weight: MESSAGE_WEIGHTS[code] });

  for (const [code, patterns] of Object.entries(ASKS) as [MessageIndicatorCode, RegExp[]][]) {
    // an install/app link is a warning in itself, so only the "ask" phrases are cancelled by "do not"
    if (matches(text, patterns, code !== "remote_access")) add(code);
  }
  for (const [code, patterns] of Object.entries(SIMPLE) as [MessageIndicatorCode, RegExp[]][]) {
    if (matches(text, patterns, false)) add(code);
  }

  // Links: judge each one with the link checker (no link is ever opened).
  const links = extractLinks(message);
  if (links.length > 0) {
    const worst = Math.max(
      ...links.map((link) => {
        const a = analyzeUrl(link);
        return a.valid ? a.result.score : 0;
      }),
    );
    add(worst >= 30 ? "suspicious_link" : "link_present");
  }

  return buildResult("message", found);
}
