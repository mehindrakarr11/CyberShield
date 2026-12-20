"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { resetPasswordAction, type AuthState } from "@/lib/actions/auth";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { errorText } from "./useAuthText";

export function ResetForm({
  locale,
  auth,
  errors,
}: {
  locale: string;
  auth: Dictionary["auth"];
  errors: Dictionary["errors"];
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(resetPasswordAction, {});
  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {state.error && <Alert variant="error">{errorText(errors, state.error)}</Alert>}
      <PasswordField
        label={auth.newPassword}
        hint={auth.passwordHint}
        name="password"
        autoComplete="new-password"
        required
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
        error={errorText(errors, state.fieldErrors?.password)}
      />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {auth.submitReset}
      </Button>
    </form>
  );
}
