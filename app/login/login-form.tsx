"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  const expired = useSearchParams().get("expired") === "1";

  return (
    <form action={action} className="loginform">
      {state?.error ? (
        <p className="formerror" role="alert">{state.error}</p>
      ) : expired ? (
        <p className="formnote">You were signed out after 7 days. Please log in again.</p>
      ) : null}

      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required maxLength={254} defaultValue={state?.email} autoFocus />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required maxLength={200} />
      </label>

      <button type="submit" className="btn primary wide" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
