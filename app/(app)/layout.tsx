import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Account } from "@/components/account";
import { countDocs } from "@/lib/docs";

/** Every page behind the login gets the sidebar and top bar. */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      account={<Account />}
      docCount={
        <Suspense fallback={null}>
          <DocCount />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

async function DocCount() {
  return await countDocs();
}
