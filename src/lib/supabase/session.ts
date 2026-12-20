import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "./env";

/**
 * Called by proxy.ts on every page request.
 * Supabase sessions expire quickly and are renewed here, then stored back in cookies.
 * `respond` builds the response (a redirect or a pass-through) so cookies are attached to it.
 */
export async function refreshSession(
  request: NextRequest,
  makeResponse: () => NextResponse,
): Promise<{ response: NextResponse; loggedIn: boolean }> {
  let response = makeResponse();
  const env = getSupabaseEnv();
  if (!env) return { response, loggedIn: false };

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = makeResponse();
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  return { response, loggedIn: !!data.user };
}
