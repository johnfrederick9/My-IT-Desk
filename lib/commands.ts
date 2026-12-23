import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CategoryId, Command, Shell } from "@/lib/data";

// Reading commands. Same rules as docs: login checked first, and Row Level Security
// in Supabase only ever returns your own rows.

type CommandRow = {
  id: string;
  title: string;
  cat: CategoryId | null;
  shell: Shell;
  risk: "read" | "change";
  code: string;
  pinned: boolean;
};

export type { CommandRow };

export const COMMAND_COLUMNS = "id, title, cat, shell, risk, code, pinned";

export function toCommand(r: CommandRow): Command {
  return { id: r.id, title: r.title, cat: r.cat ?? "", shell: r.shell, risk: r.risk, code: r.code, pinned: r.pinned };
}

/** All your commands, newest first (ones added together, like the samples, by name). Read once per page view. */
export const listCommands = cache(async function listCommands(): Promise<Command[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("commands")
    .select(COMMAND_COLUMNS)
    .order("created_at", { ascending: false })
    .order("title")
    .limit(2000);
  if (error) throw new Error("Could not load commands.");
  return (data as CommandRow[]).map(toCommand);
});

/** How many commands you have (for the sidebar). */
export async function countCommands(): Promise<number> {
  await getCurrentUser();
  const supabase = await createClient();
  const { count, error } = await supabase.from("commands").select("id", { count: "exact", head: true });
  if (error) return 0;
  return count ?? 0;
}
