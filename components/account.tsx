import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { getCurrentUser } from "@/lib/auth";
import { signOut, signOutEverywhere } from "@/lib/auth-actions";

/** Sidebar footer: who is logged in, plus the two sign-out buttons. */
export function Account() {
  return (
    <div className="account">
      <div className="private">
        <Icon name="lock" />
        <span>
          <b>Private workspace</b>
          <br />
          <Suspense fallback={<span className="faint">Checking login…</span>}>
            <AccountEmail />
          </Suspense>
        </span>
      </div>
      <div className="acctbtns">
        <form action={signOut}>
          <button type="submit" className="linkbtn">Sign out</button>
        </form>
        <form action={signOutEverywhere}>
          <button type="submit" className="linkbtn" title="Signs you out on every device and browser">
            Sign out everywhere
          </button>
        </form>
      </div>
    </div>
  );
}

async function AccountEmail() {
  const user = await getCurrentUser();
  return <span className="email">{user.email}</span>;
}
