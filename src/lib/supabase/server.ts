import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * It acts AS THE LOGGED-IN USER, so the database's Row Level Security rules apply.
 * Create a new client for every request; never share one between requests.
 * Returns null when Supabase is not configured (fresh clone without .env.local).
 */
export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, which cannot set cookies.
          // This is fine: the proxy refreshes the session on every request.
        }
      },
    },
  });
}

/**
 * The logged-in user and their profile, or nulls.
 * getUser() asks Supabase to verify the session, so it can be trusted on the server.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, user: null, profile: null };

  const { data } = await supabase.auth.getUser();
  if (!data.user) return { supabase, user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, preferred_language, age_group, role")
    .eq("id", data.user.id)
    .maybeSingle();

  return { supabase, user: data.user, profile };
}
