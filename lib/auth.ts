import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string };

/**
 * The logged-in user, checked on the server. Every server action and data read calls this first,
 * so the login is checked close to the data and not only in proxy.ts.
 */
export async function getCurrentUser(): Promise<CurrentUser> {
  // The login must be checked for each real visit, never ahead of time (Supabase reads the clock to check expiry).
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) redirect("/login");
  return { id: claims.sub, email: claims.email ?? "" };
}
