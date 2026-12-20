"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { resetSchema } from "@/lib/validation/auth";
import { profileSchema } from "@/lib/validation/forms";
import { localeFrom, parse, type AuthState } from "./form";

/** Save the learner's own name, language and age group. The role can never be changed here. */
export async function updateProfileAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = localeFrom(formData);
  const parsed = parse(profileSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/${locale}/login`);

  const { fullName, preferredLanguage, ageGroup } = parsed.data;
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, preferred_language: preferredLanguage, age_group: ageGroup })
    .eq("id", auth.user.id);
  if (error) return { error: "unknown" };

  // Show the page in the newly chosen language
  redirect(`/${preferredLanguage}/profile?saved=1`);
}

export async function changePasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = parse(resetSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  return error ? { error: "unknown" } : { done: "password-updated" };
}
