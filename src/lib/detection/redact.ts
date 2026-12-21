// Remove personal details before text is stored (scam reports). The pasted text is shown
// back to the person and is NEVER saved by a scan; only a report they choose to send is saved,
// and only after this clean-up.

/** Replace phone numbers, e-mail addresses, long digit strings and UPI ids with a marker. */
export function redact(text: string): string {
  return (
    text
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email removed]")
      // UPI ids look like name@bank (no dot after the @), so they are caught before e-mail ids would be
      .replace(/\b[\w.-]{2,}@[a-z]{2,}\b/gi, "[upi id removed]")
      // phone numbers and card/account/Aadhaar numbers: 6 or more digits, even with spaces or dashes
      .replace(/(?:\+?\d[\s-]?){6,}\d/g, "[number removed]")
  );
}
