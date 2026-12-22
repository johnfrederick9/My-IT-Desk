"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SIGNED_IN_COOKIE } from "@/lib/supabase/config";

/** Sign out on this device only. */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  (await cookies()).delete(SIGNED_IN_COOKIE);
  redirect("/login");
}

/** Sign out on every device and browser where this account is logged in. */
export async function signOutEverywhere() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  (await cookies()).delete(SIGNED_IN_COOKIE);
  redirect("/login");
}
