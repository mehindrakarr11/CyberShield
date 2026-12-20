"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { forgotPasswordAction, type AuthState } from "@/lib/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { errorText } from "./useAuthText";

export function ForgotForm({
  locale,
  auth,
  errors,
}: {
  locale: string;
  auth: Dictionary["auth"];
  errors: Dictionary["errors"];
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    forgotPasswordAction,
    {},
  );

  if (state.done === "check-email") {
    return (
      <Alert variant="success" title={auth.checkEmailTitle}>
        {auth.checkEmailReset}
      </Alert>
    );
  }
  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <p>{auth.forgotIntro}</p>
      {state.error && <Alert variant="error">{errorText(errors, state.error)}</Alert>}
      <TextField
        label={auth.email}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errorText(errors, state.fieldErrors?.email)}
      />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {auth.submitForgot}
      </Button>
    </form>
  );
}
