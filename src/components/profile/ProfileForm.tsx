"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { errorText } from "@/components/auth/useAuthText";
import type { AuthState } from "@/lib/actions/form";
import { updateProfileAction } from "@/lib/actions/profile";
import { localeNames, locales } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Profile } from "@/types";

export function ProfileForm({
  locale,
  profile,
  saved,
  dict,
}: {
  locale: string;
  profile: Profile;
  saved: boolean;
  dict: Dictionary;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(updateProfileAction, {});
  const { auth, errors, profile: p } = dict;
  const fe = state.fieldErrors;

  return (
    <form action={formAction} noValidate className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {saved && !state.error && !fe && <Alert variant="success">{p.saved}</Alert>}
      {state.error && <Alert variant="error">{errorText(errors, state.error)}</Alert>}
      <TextField
        label={auth.fullName}
        name="fullName"
        autoComplete="name"
        required
        maxLength={100}
        defaultValue={profile.full_name}
        error={errorText(errors, fe?.fullName)}
      />
      <SelectField
        label={auth.preferredLanguage}
        name="preferredLanguage"
        defaultValue={profile.preferred_language}
        options={locales.map((l) => ({ value: l, label: localeNames[l] }))}
      />
      <SelectField
        label={auth.ageGroup}
        name="ageGroup"
        defaultValue={profile.age_group ?? ""}
        options={[
          { value: "", label: auth.ageNone },
          { value: "student", label: auth.ageStudent },
          { value: "adult", label: auth.ageAdult },
          { value: "senior", label: auth.ageSenior },
        ]}
      />
      <Button type="submit" size="lg" disabled={pending}>
        {p.save}
      </Button>
    </form>
  );
}
