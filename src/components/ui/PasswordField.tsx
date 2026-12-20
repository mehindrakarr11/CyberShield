"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";
import { inputClasses, type FieldProps } from "./TextField";

/** Password input with a clearly labelled Show / Hide button (helpful for senior citizens). */
export function PasswordField({
  label,
  hint,
  error,
  showLabel,
  hideLabel,
  name,
  ...props
}: FieldProps & { showLabel: string; hideLabel: string } & Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "id"
  >) {
  const [visible, setVisible] = useState(false);
  const id = name ?? "password";
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block font-semibold text-navy-950">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        className={`${inputClasses} ${error ? "border-danger-fg" : "border-line-strong"}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-700 underline"
      >
        <Icon aria-hidden="true" className="h-5 w-5" />
        {visible ? hideLabel : showLabel}
      </button>
      {error && (
        <p id={errorId} className="text-sm font-semibold text-danger-fg">
          {error}
        </p>
      )}
    </div>
  );
}
