import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { Account } from "@/components/account";
import { countCommands } from "@/lib/commands";
import { countDocs } from "@/lib/docs";

/** Every page behind the login gets the sidebar and top bar. */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      account={<Account />}
      counts={{
        "/docs": (
          <Suspense fallback={null}>
            <Count of={countDocs} />
          </Suspense>
        ),
        "/commands": (
          <Suspense fallback={null}>
            <Count of={countCommands} />
          </Suspense>
        ),
      }}
    >
      {children}
    </AppShell>
  );
}

async function Count({ of }: { of: () => Promise<number> }) {
  return await of();
}
