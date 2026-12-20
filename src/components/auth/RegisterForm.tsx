"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { registerAction, type AuthState } from "@/lib/actions/auth";
import { localeNames, locales } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { format } from "@/lib/i18n/format";
import { errorText } from "./useAuthText";

export function RegisterForm({
  locale,
  auth,
  errors,
}: {
  locale: string;
  auth: Dictionary["auth"];
  errors: Dictionary["errors"];
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(registerAction, {});

  if (state.done === "check-email") {
    return (
      <Alert variant="success" title={auth.checkEmailTitle}>
        {format(auth.checkEmailRegister, { email: state.email ?? "" })}
      </Alert>
    );
  }

  const fe = state.fieldErrors;
  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {state.error && <Alert variant="error">{errorText(errors, state.error)}</Alert>}
      <TextField
        label={auth.fullName}
        name="fullName"
        autoComplete="name"
        required
        maxLength={100}
        error={errorText(errors, fe?.fullName)}
      />
      <TextField
        label={auth.email}
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errorText(errors, fe?.email)}
      />
      <PasswordField
        label={auth.password}
        hint={auth.passwordHint}
        name="password"
        autoComplete="new-password"
        required
        showLabel={auth.showPassword}
        hideLabel={auth.hidePassword}
        error={errorText(errors, fe?.password)}
      />
      <SelectField
        label={auth.preferredLanguage}
        name="preferredLanguage"
        defaultValue={locale}
        options={locales.map((l) => ({ value: l, label: localeNames[l] }))}
      />
      <SelectField
        label={auth.ageGroup}
        name="ageGroup"
        defaultValue=""
        options={[
          { value: "", label: auth.ageNone },
          { value: "student", label: auth.ageStudent },
          { value: "adult", label: auth.ageAdult },
          { value: "senior", label: auth.ageSenior },
        ]}
      />
      <p className="text-sm text-muted">{auth.noSensitiveData}</p>
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {auth.submitRegister}
      </Button>
    </form>
  );
}
