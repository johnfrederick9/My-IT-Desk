import "server-only";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { COMMAND_COLUMNS, toCommand, type CommandRow } from "@/lib/commands";
import { DOC_COLUMNS, toDoc, type DocRow } from "@/lib/docs";
import type { Command, Doc } from "@/lib/data";

export type RecentItem = { kind: "doc"; at: string; doc: Doc } | { kind: "command"; at: string; cmd: Command };

/** What you opened (docs) or copied (commands) last, newest first. */
export async function listRecent(limit = 24): Promise<RecentItem[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const [docs, cmds] = await Promise.all([
    supabase
      .from("docs")
      .select(`${DOC_COLUMNS}, viewed_at`)
      .not("viewed_at", "is", null)
      .order("viewed_at", { ascending: false })
      .limit(limit),
    supabase
      .from("commands")
      .select(`${COMMAND_COLUMNS}, viewed_at`)
      .not("viewed_at", "is", null)
      .order("viewed_at", { ascending: false })
      .limit(limit),
  ]);
  if (docs.error || cmds.error) throw new Error("Could not load recent items.");
  const items: RecentItem[] = [
    ...(docs.data as (DocRow & { viewed_at: string })[]).map((r) => ({ kind: "doc" as const, at: r.viewed_at, doc: toDoc(r) })),
    ...(cmds.data as (CommandRow & { viewed_at: string })[]).map((r) => ({
      kind: "command" as const,
      at: r.viewed_at,
      cmd: toCommand(r),
    })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
