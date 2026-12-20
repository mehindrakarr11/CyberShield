import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

/** Supabase client for Client Components (runs in the browser). Use sparingly. */
export function createClient() {
  const env = getSupabaseEnv();
  if (!env) throw new Error("Supabase is not configured. See README.md, step 3.");
  return createBrowserClient(env.url, env.key);
}
