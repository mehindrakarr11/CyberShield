import type { SelectHTMLAttributes } from "react";
import { inputClasses, type FieldProps } from "./TextField";

export interface Option {
  value: string;
  label: string;
}

export function SelectField({
  label,
  hint,
  error,
  id,
  name,
  options,
  ...props
}: FieldProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & { id?: string; options: Option[] }) {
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
      <select
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={`${inputClasses} ${error ? "border-danger-fg" : "border-line-strong"}`}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-sm font-semibold text-danger-fg">
          {error}
        </p>
      )}
    </div>
  );
}
