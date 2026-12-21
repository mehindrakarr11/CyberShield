// Shared shapes for the scam detection engine (messages and links).
//
// The engine is plain TypeScript with no database or network access, so it can be unit
// tested on its own. It never returns sentences: it returns indicator CODES, and the page
// turns each code into a sentence in the visitor's language (messages/<language>.json).

export type RiskLevel = "low" | "medium" | "high";
export type DetectionKind = "message" | "url";

/** One warning sign that was found, with how many points it added to the score. */
export interface Indicator {
  code: string;
  weight: number;
}

/** What both detectors return, so the result screen and the database treat them the same way. */
export interface DetectionResult {
  kind: DetectionKind;
  /** 0 to 100. A count of warning signs, NOT a probability that the content is a scam. */
  score: number;
  level: RiskLevel;
  indicators: Indicator[];
}

/** Longest message we analyse. The same limit is checked again on the server. */
export const MAX_MESSAGE_LENGTH = 5000;
/** Longest link we analyse (browsers and servers rarely accept more than about 2,000). */
export const MAX_URL_LENGTH = 2048;
