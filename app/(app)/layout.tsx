import { AppShell } from "@/components/app-shell";
import { Account } from "@/components/account";

/** Every page behind the login gets the sidebar and top bar. */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <AppShell account={<Account />}>{children}</AppShell>;
}
