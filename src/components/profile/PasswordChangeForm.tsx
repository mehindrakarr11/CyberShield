"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { errorText } from "@/components/auth/useAuthText";
import type { AuthState } from "@/lib/actions/form";
import { changePasswordAction } from "@/lib/actions/profile";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function PasswordChangeForm({ locale, dict }: { locale: string; dict: Dictionary }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    changePasswordAction,
    {},
  );
  const { auth, errors } = dict;

  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {state.done === "password-updated" && <Alert variant="success">{auth.passwordUpdated}</Alert>}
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
      <Button type="submit" size="lg" variant="secondary" disabled={pending}>
        {auth.submitReset}
      </Button>
    </form>
  );
}
