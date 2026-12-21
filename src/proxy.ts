import { NextResponse, type NextRequest } from "next/server";
import {
  LOCALE_COOKIE,
  defaultLocale,
  hasLocale,
  splitLocale,
  type Locale,
} from "@/lib/i18n/config";
import { refreshSession } from "@/lib/supabase/session";

// "Proxy" is the Next.js 16 name for middleware: it runs BEFORE a page is rendered.
// It does three jobs:
//   1. Language: make sure every address starts with /en, /kn or /hi.
//   2. Session: keep the Supabase login fresh.
//   3. Guard: send visitors who are not logged in away from learner and admin pages.
// The ADMIN role check is done in the admin layout and, for real, by database RLS.

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/scenarios",
  "/quizzes",
  "/progress",
  "/achievements",
  "/profile",
  "/report",
  "/detect/history",
  "/admin",
];

function isProtected(path: string) {
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
}

/** Choose a language for visitors who open "/" or another address with no language. */
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (hasLocale(saved)) return saved;

  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0].trim().toLowerCase().split("-")[0];
    if (hasLocale(code)) return code;
  }
  return defaultLocale;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // The email-link handler lives outside the language folders: only refresh the session.
  if (pathname.startsWith("/auth/")) {
    return (await refreshSession(request, () => NextResponse.next({ request }))).response;
  }

  const { locale, rest } = splitLocale(pathname);

  // 1. No language in the address: redirect to the preferred one.
  if (!locale) {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // 2 and 3. Session refresh and guard.
  const needsLogin = isProtected(rest);
  const { response, loggedIn } = await refreshSession(request, () =>
    NextResponse.next({ request }),
  );

  if (needsLogin && !loggedIn && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/login`;
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // Remember the language for the next visit.
  if (request.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  // Skip Next.js internals and files with an extension (images, fonts, favicon).
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
