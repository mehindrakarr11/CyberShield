import "server-only";

// OPTIONAL known-bad-link check using Google Safe Browsing (Lookup API v4).
// It is switched off unless GOOGLE_SAFE_BROWSING_API_KEY is set on the SERVER.
//
//  - The key is read only here, on the server, and is never sent to the browser.
//  - The web address is sent to Google's service to be looked up. This is why the feature is
//    opt-in and why the privacy page says so. The address is NOT opened by our server.
//  - If the service is not configured, is slow or fails, the scan carries on without it.

export type Reputation = "malicious" | "not_listed" | "unavailable";

const ENDPOINT = "https://safebrowsing.googleapis.com/v4/threatMatches:find";

export async function checkReputation(
  url: string,
  fetchImpl: typeof fetch = fetch,
  apiKey: string | undefined = process.env.GOOGLE_SAFE_BROWSING_API_KEY,
): Promise<Reputation> {
  if (!apiKey) return "unavailable";
  try {
    const response = await fetchImpl(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client: { clientId: "cybershield", clientVersion: "1.0" },
        threatInfo: {
          threatTypes: [
            "MALWARE",
            "SOCIAL_ENGINEERING",
            "UNWANTED_SOFTWARE",
            "POTENTIALLY_HARMFUL_APPLICATION",
          ],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [{ url }],
        },
      }),
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!response.ok) return "unavailable";
    const body = (await response.json()) as { matches?: unknown[] };
    return Array.isArray(body.matches) && body.matches.length > 0 ? "malicious" : "not_listed";
  } catch {
    return "unavailable";
  }
}
