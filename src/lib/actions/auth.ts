"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/lib/validation/auth";
import { localeFrom, parse, type AuthState } from "./form";

export type { AuthState } from "./form";

/** Only allow redirects to pages on this site: "/kn/dashboard" yes, "//evil.com" no. */
function safeNext(value: FormDataEntryValue | null, locale: Locale): string {
  const next = typeof value === "string" ? value : "";
  const ok = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\");
  return ok ? next : `/${locale}/dashboard`;
}

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return process.env.NEXT_PUBLIC_SITE_URL ?? `${proto}://${host}`;
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeFrom(formData);
  const parsed = parse(loginSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "invalidCredentials" };

  redirect(safeNext(formData.get("next"), locale));
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = localeFrom(formData);
  const parsed = parse(registerSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;
  const { fullName, email, password, preferredLanguage, ageGroup } = parsed.data;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // The database trigger copies these into the "profiles" table.
      // The role is ALWAYS "learner": the trigger ignores anything else.
      data: { full_name: fullName, preferred_language: preferredLanguage, age_group: ageGroup },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(`/${locale}/dashboard`)}`,
    },
  });

  if (error) {
    return { error: /already|registered|exists/i.test(error.message) ? "emailInUse" : "unknown" };
  }
  // With email confirmation switched on there is no session yet: ask the user to check email.
  if (!data.session) return { done: "check-email", email };

  redirect(`/${locale}/dashboard`);
}

export async function forgotPasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = localeFrom(formData);
  const parsed = parse(forgotSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };

  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(`/${locale}/reset-password`)}`,
  });
  // Always show the same message, so nobody can use this form to find out who has an account.
  return { done: "check-email" };
}

export async function resetPasswordAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const locale = localeFrom(formData);
  const parsed = parse(resetSchema, Object.fromEntries(formData));
  if (parsed.state) return parsed.state;

  const supabase = await createClient();
  if (!supabase) return { error: "notConfigured" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "unknown" };

  redirect(`/${locale}/dashboard`);
}

export async function logoutAction(formData: FormData) {
  const locale = localeFrom(formData);
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect(`/${locale}`);
}
