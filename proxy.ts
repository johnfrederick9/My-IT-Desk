import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_OPTIONS, SIGNED_IN_COOKIE, isSessionTooOld, signedInAt, supabaseEnv } from "@/lib/supabase/config";

// Pages you can open while logged out.
const PUBLIC_PATHS = new Set(["/login"]);

/**
 * Runs before every page: keeps the login fresh, sends logged-out visitors to /login,
 * and signs you out once your login is older than 7 days.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();

  const supabase = createServerClient(url, key, {
    cookieOptions: AUTH_COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Checks the signed session token (and refreshes it when needed).
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const isPublic = PUBLIC_PATHS.has(request.nextUrl.pathname);

  if (claims && isSessionTooOld(signedInAt(claims.amr, request.cookies.get(SIGNED_IN_COOKIE)?.value))) {
    await supabase.auth.signOut(); // ends this login at Supabase too and clears the cookies
    const res = redirectKeepingCookies(request, "/login?expired=1", response);
    res.cookies.delete(SIGNED_IN_COOKIE);
    return res;
  }
  if (!claims && !isPublic) return redirectKeepingCookies(request, "/login", response);
  if (claims && isPublic) return redirectKeepingCookies(request, "/", response);
  return response;
}

function redirectKeepingCookies(request: NextRequest, to: string, from: NextResponse) {
  const res = NextResponse.redirect(new URL(to, request.url));
  from.cookies.getAll().forEach((c) => res.cookies.set(c));
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = {
  // Everything except Next.js files, robots.txt and images.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
