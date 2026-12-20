import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Supabase emails (confirm account, reset password) link here with a one-time ?code=.
// We swap the code for a login session, then send the user on to ?next=.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/en/dashboard";
  // Only allow redirects to pages on this site.
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/en/dashboard";

  const supabase = await createClient();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL("/en/login", origin));
}
