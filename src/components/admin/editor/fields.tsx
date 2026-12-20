"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Markdown } from "@/components/ui/Markdown";
import type { Language, Text3 } from "@/lib/admin/types";
import { TranslatableField } from "./TranslatableField";
import type { EditText } from "./parts";

/** A single tick box with a large click area. */
export function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-teal-700"
      />
      {label}
    </label>
  );
}

/**
 * Long Markdown text in the language chosen in the editor's tabs, with a "Show preview" button.
 * The preview uses the same Markdown renderer as the learner pages, so what you see is what
 * learners get.
 */
export function MarkdownField({
  id,
  label,
  value,
  lang,
  onChange,
  optional,
  rows = 12,
  t,
}: {
  id: string;
  label: string;
  value: Text3;
  lang: Language;
  onChange: (value: Text3) => void;
  optional?: boolean;
  rows?: number;
  t: EditText;
}) {
  const [preview, setPreview] = useState(false);
  const labels = {
    englishReference: t.englishReference,
    fieldMissing: t.fieldMissing,
    optional: t.optional,
    englishRequired: t.englishRequired,
  };
  return (
    <div className="space-y-2">
      <TranslatableField
        id={id}
        label={label}
        value={value}
        lang={lang}
        labels={labels}
        multiline
        rows={rows}
        optional={optional}
        hint={t.markdownHint}
        onChange={onChange}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => setPreview((p) => !p)}
        aria-expanded={preview}
      >
        {preview ? t.hidePreview : t.showPreview}
      </Button>
      {preview && (
        <div
          className="rounded-lg border-2 border-dashed border-line-strong bg-white p-4 text-lg"
          aria-label={t.previewTitle}
        >
          {value[lang].trim() ? (
            <Markdown>{value[lang]}</Markdown>
          ) : (
            <p className="text-muted">{t.previewEmpty}</p>
          )}
        </div>
      )}
    </div>
  );
}
