"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { loginAction, type AuthState } from "@/lib/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { errorText } from "./useAuthText";

export function LoginForm({
  locale,
  next,
  auth,
  errors,
}: {
  locale: string;
  next: string;
  auth: Dictionary["auth"];
  errors: Dictionary["errors"];
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(loginAction, {});
  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      {state.error && <Alert variant="error">{errorText(errors, state.error)}</Alert>}
      <TextField
        label={auth.email}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errorText(errors, state.fieldErrors?.email)}
      />
      <PasswordField
        label={auth.password}
        name="password"
        autoComplete="current-password"
        required
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
        error={errorText(errors, state.fieldErrors?.password)}
      />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {auth.submitLogin}
      </Button>
      <p>
        <Link href={`/${locale}/forgot-password`} className="font-semibold text-teal-700 underline">
          {auth.forgotLink}
        </Link>
      </p>
    </form>
  );
}
