import { Suspense } from "react";
import type { Metadata } from "next";
import { CommandLibrary } from "@/components/command-library";
import { listCommands } from "@/lib/commands";
import { SHELLS, type Shell } from "@/lib/data";

export const metadata: Metadata = { title: "Command Library" };

export default function CommandsPage({ searchParams }: PageProps<"/commands">) {
  return (
    <Suspense fallback={<p className="empty">Loading commands…</p>}>
      <Commands searchParams={searchParams} />
    </Suspense>
  );
}

async function Commands({ searchParams }: { searchParams: PageProps<"/commands">["searchParams"] }) {
  const [commands, sp] = await Promise.all([listCommands(), searchParams]);
  const shell = typeof sp.shell === "string" && sp.shell in SHELLS ? (sp.shell as Shell) : "all";
  return (
    <CommandLibrary
      // Start over with the saved list when the library goes from empty to filled (sample commands) or back.
      key={commands.length ? "filled" : "empty"}
      commands={commands}
      initialShell={shell}
    />
  );
}
