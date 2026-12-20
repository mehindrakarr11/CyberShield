import { inputClasses } from "@/components/ui/TextField";
import type { Language, Text3 } from "@/lib/admin/types";

/**
 * A text field that stores English, Kannada and Hindi together. It shows the language that is
 * currently selected in the editor's language tabs. While writing a translation, the English
 * text is shown above the box for reference.
 */
export function TranslatableField({
  id,
  label,
  value,
  onChange,
  lang,
  multiline = false,
  optional = false,
  rows = 3,
  hint,
  labels,
}: {
  id: string;
  label: string;
  value: Text3;
  onChange: (value: Text3) => void;
  lang: Language;
  multiline?: boolean;
  optional?: boolean;
  /** visible lines of a multiline box */
  rows?: number;
  hint?: string;
  labels: {
    englishReference: string;
    fieldMissing: string;
    optional: string;
    englishRequired: string;
  };
}) {
  const needsTranslation = lang !== "en" && value.en.trim() !== "" && value[lang].trim() === "";
  const common = {
    id,
    lang,
    value: value[lang],
    onChange: (event: { target: { value: string } }) =>
      onChange({ ...value, [lang]: event.target.value }),
    className: `${inputClasses} border-line-strong ${multiline ? "min-h-24" : ""}`,
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-semibold text-navy-950">
        {label}
        {optional && <span className="ml-2 font-normal text-muted">{labels.optional}</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {lang !== "en" && value.en.trim() !== "" && (
        <p className="rounded-lg bg-navy-100 px-3 py-2 text-sm text-navy-950">
          <span className="font-semibold">{labels.englishReference}</span> {value.en}
        </p>
      )}
      {multiline ? <textarea rows={rows} {...common} /> : <input type="text" {...common} />}
      {needsTranslation && (
        <p className="text-sm font-semibold text-warning-fg">{labels.fieldMissing}</p>
      )}
    </div>
  );
}
