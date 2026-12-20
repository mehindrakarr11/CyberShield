import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "onDarkOutline" | "onDarkSolid";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-center " +
  "transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-teal-700 text-white hover:bg-teal-800",
  secondary: "bg-navy-950 text-white hover:bg-navy-800",
  outline: "border-2 border-navy-950 bg-white text-navy-950 hover:bg-navy-100",
  ghost: "text-teal-700 underline hover:bg-teal-50",
  // For use on the navy header / footer only
  onDarkOutline: "border-2 border-white text-white hover:bg-navy-800",
  onDarkSolid: "bg-white text-navy-950 hover:bg-teal-100",
};

// Minimum height keeps every button at least 44 px tall (NFR-USE-01).
const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-base",
  lg: "min-h-13 px-7 text-lg",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", extra = "") {
  return [base, variants[variant], sizes[size], extra].filter(Boolean).join(" ");
}

interface StyleProps {
  variant?: Variant;
  size?: Size;
}

/** A real <button>. Use for actions (submit, save). */
export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & StyleProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

/** A link that looks like a button. Use for navigation. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
