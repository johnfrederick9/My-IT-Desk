// Shared Supabase settings for the server (proxy, server components, server actions).
// The keys are server-only on purpose: they have no NEXT_PUBLIC_ prefix, so they never reach the browser.

/** Auto sign-out: after this long you have to log in again, even if you keep using the site. */
export const MAX_SESSION_SECONDS = 7 * 24 * 60 * 60;

/** Our own record of when you logged in (backup for the 7-day rule). */
export const SIGNED_IN_COOKIE = "mid_signed_in_at";

const secure = process.env.NODE_ENV === "production";

/** Login cookies: hidden from page scripts (httpOnly), HTTPS-only online, and gone after 7 days. */
export const AUTH_COOKIE_OPTIONS = {
  path: "/",
  httpOnly: true,
  secure,
  sameSite: "lax" as const,
  maxAge: MAX_SESSION_SECONDS,
};

export function supabaseEnv() {
  const url = process.env.NEXT_SUPABASE_URL;
  const key = process.env.NEXT_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_SUPABASE_URL or NEXT_SUPABASE_PUBLISHABLE_KEY.");
  }
  return { url, key };
}

type AmrEntry = { method?: string; timestamp?: number } | string;

/**
 * When this login happened, in seconds. Supabase signs the login time into the session token (amr),
 * so it can't be changed by the browser; our own cookie is only a fallback.
 */
export function signedInAt(amr: AmrEntry[] | undefined, fallbackCookie: string | undefined): number | null {
  const times = (amr ?? []).flatMap((e) => (typeof e === "object" && typeof e.timestamp === "number" ? [e.timestamp] : []));
  if (times.length) return Math.max(...times);
  const fromCookie = Number(fallbackCookie);
  return Number.isFinite(fromCookie) && fromCookie > 0 ? fromCookie : null;
}

export function isSessionTooOld(loginTime: number | null): boolean {
  return loginTime === null || Date.now() / 1000 - loginTime > MAX_SESSION_SECONDS;
}
