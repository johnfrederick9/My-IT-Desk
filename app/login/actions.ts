"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { AUTH_COOKIE_OPTIONS, SIGNED_IN_COOKIE } from "@/lib/supabase/config";

export type LoginState = { error?: string; email?: string } | undefined;

// One message for every failure, so the page never tells anyone which part was wrong.
const GENERIC_ERROR = "Wrong email or password.";

const LoginInput = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
});

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = LoginInput.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: GENERIC_ERROR, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Only the error code goes to the server log (Vercel → Logs), never the email or password.
    console.warn("Login failed:", error.code ?? error.status);
    return { error: GENERIC_ERROR, email };
  }

  (await cookies()).set(SIGNED_IN_COOKIE, String(Math.floor(Date.now() / 1000)), AUTH_COOKIE_OPTIONS);
  redirect("/");
}
