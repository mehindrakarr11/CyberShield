"use client";

import { useState, useTransition } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { inputClasses } from "@/components/ui/TextField";
import { submitReportAction } from "@/lib/actions/detection";
import { reportTypes } from "@/lib/validation/detection";
import type { DetectText } from "./types";

type Failure = "short" | "long" | "limit" | "login" | "save";

/** "Report a scam" form. The server removes numbers and e-mail addresses before saving. */
export function ReportForm({ t }: { t: DetectText }) {
  const [type, setType] = useState<(typeof reportTypes)[number]>("sms");
  const [text, setText] = useState("");
  const [error, setError] = useState<Failure | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  const typeNames: Record<(typeof reportTypes)[number], string> = {
    sms: t.typeSms,
    whatsapp: t.typeWhatsapp,
    email: t.typeEmail,
    website: t.typeWebsite,
    call: t.typeCall,
    other: t.typeOther,
  };
  const errorText: Record<Failure, string> = {
    short: t.reportErrShort,
    long: t.reportErrLong,
    limit: t.reportErrLimit,
    login: t.reportErrLogin,
    save: t.reportErrSave,
  };

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSent(false);
    startTransition(async () => {
      try {
        const out = await submitReportAction({ reportType: type, description: text });
        if (out.ok) {
          setSent(true);
          setText("");
        } else setError(out.error);
      } catch {
        setError("save");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <SelectField
        label={t.typeLabel}
        name="report-type"
        value={type}
        onChange={(e) => setType(e.target.value as (typeof reportTypes)[number])}
        options={reportTypes.map((v) => ({ value: v, label: typeNames[v] }))}
      />

      <div className="space-y-1.5">
        <label htmlFor="report-text" className="block font-semibold text-navy-950">
          {t.descLabel}
        </label>
        <p id="report-hint" className="text-sm text-muted">
          {t.descHint}
        </p>
        <textarea
          id="report-text"
          rows={6}
          maxLength={2500}
          value={text}
          disabled={pending}
          placeholder={t.descPlaceholder}
          onChange={(e) => setText(e.target.value)}
          aria-invalid={error === "short" || error === "long"}
          aria-describedby={"report-hint" + (error ? " report-error" : "")}
          className={`${inputClasses} border-line-strong`}
        />
        <p className="text-sm text-muted">{text.length} / 2000</p>
        {error && (
          <p id="report-error" role="alert" className="font-semibold text-danger-fg">
            {errorText[error]}
          </p>
        )}
      </div>

      {sent && <Alert variant="success">{t.reportSent}</Alert>}

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? t.reportSending : t.reportSubmit}
      </Button>
    </form>
  );
}
