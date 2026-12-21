"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { inputClasses } from "@/components/ui/TextField";
import {
  scanMessageAction,
  scanUrlAction,
  type ScanError,
  type ScanOutcome,
} from "@/lib/actions/detection";
import { MAX_MESSAGE_LENGTH, MAX_URL_LENGTH } from "@/lib/detection/types";
import { ResultPanel } from "./ResultPanel";
import type { DetectText } from "./types";

type Success = Extract<ScanOutcome, { ok: true }>;

/**
 * One form for both checkers: a text box for a message, a single line for a link.
 * The text is sent to a Server Action, checked there, and only the result comes back.
 */
export function ScanForm({
  kind,
  t,
  locale,
  loggedIn,
}: {
  kind: "message" | "url";
  t: DetectText;
  locale: string;
  loggedIn: boolean;
}) {
  const [value, setValue] = useState("");
  const [save, setSave] = useState(loggedIn);
  const [error, setError] = useState<ScanError | "unknown" | null>(null);
  const [outcome, setOutcome] = useState<Success | null>(null);
  const [pending, startTransition] = useTransition();
  const resultRef = useRef<HTMLDivElement>(null);

  const isMessage = kind === "message";
  const limit = isMessage ? MAX_MESSAGE_LENGTH : MAX_URL_LENGTH;
  const label = isMessage ? t.messageLabel : t.urlLabel;
  const hint = isMessage ? t.messageHint : t.urlHint;
  const placeholder = isMessage ? t.messagePlaceholder : t.urlPlaceholder;
  const errorText: Record<ScanError | "unknown", string> = {
    empty: t.errEmpty,
    too_long: t.errTooLong,
    invalid_url: t.errInvalidUrl,
    rate_limited: t.errRateLimited,
    unknown: t.errUnknown,
  };

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setOutcome(null);
    if (!value.trim()) return setError("empty");
    if (value.length > limit) return setError("too_long");

    startTransition(async () => {
      try {
        const out = isMessage
          ? await scanMessageAction({ text: value, save: save && loggedIn })
          : await scanUrlAction({ url: value, save: save && loggedIn });
        if (out.ok) {
          setOutcome(out);
          // move keyboard and screen-reader users to the result
          requestAnimationFrame(() => resultRef.current?.focus());
        } else {
          setError(out.error);
        }
      } catch {
        setError("unknown");
      }
    });
  }

  const common = {
    id: "scan-input",
    name: "scan-input",
    value,
    placeholder,
    disabled: pending,
    "aria-invalid": error === "empty" || error === "too_long" || error === "invalid_url",
    "aria-describedby": "scan-hint" + (error ? " scan-error" : ""),
    className: `${inputClasses} border-line-strong`,
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement> & React.ChangeEvent<HTMLInputElement>) =>
      setValue(e.target.value),
  } as const;

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="scan-input" className="block text-lg font-semibold text-navy-950">
            {label}
          </label>
          <p id="scan-hint" className="text-sm text-muted">
            {hint}
          </p>
          {isMessage ? (
            <textarea rows={8} maxLength={limit + 500} {...common} />
          ) : (
            <input
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              {...common}
            />
          )}
          <p className="text-sm text-muted" aria-live="polite">
            {value.length} / {limit}
          </p>
          {error && (
            <p id="scan-error" role="alert" className="font-semibold text-danger-fg">
              {errorText[error]}
            </p>
          )}
        </div>

        {loggedIn ? (
          <div className="flex items-start gap-3">
            <input
              id="save-result"
              type="checkbox"
              checked={save}
              onChange={(e) => setSave(e.target.checked)}
              className="mt-1 h-6 w-6 shrink-0 accent-teal-700"
            />
            <label htmlFor="save-result">
              <span className="font-semibold">{t.saveLabel}</span>
              <span className="block text-sm text-muted">{t.saveHint}</span>
            </label>
          </div>
        ) : (
          <p className="text-sm text-muted">{t.loginToSave}</p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? t.scanning : t.scan}
          </Button>
          <Button
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={() => {
              setValue(isMessage ? t.exampleMessageText : t.exampleUrlText);
              setError(null);
              setOutcome(null);
            }}
          >
            {t.example}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            disabled={pending || (!value && !outcome)}
            onClick={() => {
              setValue("");
              setError(null);
              setOutcome(null);
            }}
          >
            {t.clear}
          </Button>
        </div>
        <p className="text-sm text-muted">{t.exampleNote}</p>
      </form>

      <div ref={resultRef} tabIndex={-1} className="outline-offset-4">
        {outcome && <ResultPanel outcome={outcome} t={t} locale={locale} loggedIn={loggedIn} />}
      </div>
    </div>
  );
}
