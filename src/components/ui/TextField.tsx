import type { InputHTMLAttributes } from "react";

export interface FieldProps {
  label: string;
  hint?: string;
  /** Already-translated error sentence, shown under the field */
  error?: string;
}

export const inputClasses =
  "block w-full min-h-11 rounded-xl border-2 bg-white px-3.5 py-2 text-base text-ink shadow-xs " +
  "transition-colors placeholder:text-muted focus:border-teal-700";

/** Label + input + hint + error, wired together for screen readers. */
export function TextField({
  label,
  hint,
  error,
  id,
  name,
  ...props
}: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & { id?: string }) {
  const fieldId = id ?? name ?? label;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block font-semibold text-navy-950">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={`${inputClasses} ${error ? "border-danger-fg" : "border-line-strong"}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm font-semibold text-danger-fg">
          {error}
        </p>
      )}
    </div>
  );
}
