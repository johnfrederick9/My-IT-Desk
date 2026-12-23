"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { listCommands } from "@/lib/commands";
import { listDocs } from "@/lib/docs";
import { isUuid } from "@/lib/ids";
import type { CategoryId, DocType, Shell } from "@/lib/data";

// Pins, "recently opened" and the search index. Each action checks the login and its input;
// Row Level Security makes sure only your own rows can change.

export type Kind = "doc" | "command";
const TABLE: Record<Kind, string> = { doc: "docs", command: "commands" };
const valid = (kind: unknown, id: unknown): kind is Kind =>
  (kind === "doc" || kind === "command") && typeof id === "string" && isUuid(id);

export async function setPinned(kind: Kind, id: string, pinned: boolean): Promise<{ ok: boolean }> {
  await getCurrentUser();
  if (!valid(kind, id) || typeof pinned !== "boolean") return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.from(TABLE[kind]).update({ pinned }).eq("id", id);
  if (error) console.warn("Pin failed:", error.code);
  return { ok: !error };
}

/** Remembers that you opened a doc or copied a command, for the Recent page. */
export async function markViewed(kind: Kind, id: string): Promise<void> {
  await getCurrentUser();
  if (!valid(kind, id)) return;
  const supabase = await createClient();
  const { error } = await supabase.from(TABLE[kind]).update({ viewed_at: new Date().toISOString() }).eq("id", id);
  if (error) console.warn("Mark viewed failed:", error.code);
}

export async function clearRecent() {
  await getCurrentUser();
  const supabase = await createClient();
  const results = await Promise.all(
    Object.values(TABLE).map((t) => supabase.from(t).update({ viewed_at: null }).not("viewed_at", "is", null)),
  );
  if (results.some((r) => r.error)) throw new Error("Could not clear the list.");
  redirect("/recent");
}

export type SearchItem =
  | { kind: "doc"; id: string; title: string; type: DocType; cat: CategoryId | ""; pinned: boolean; text: string }
  | { kind: "command"; id: string; title: string; shell: Shell; cat: CategoryId | ""; pinned: boolean; text: string };

/** Everything the Ctrl K search looks through: your docs (newest edit first) and commands. */
export async function searchIndex(): Promise<SearchItem[]> {
  const [docs, commands] = await Promise.all([listDocs(), listCommands()]);
  return [
    ...docs.map((d) => ({
      kind: "doc" as const,
      id: d.id,
      title: d.title || "Untitled",
      type: d.type,
      cat: d.cat,
      pinned: !!d.pinned,
      text: `${d.tags.join(" ")}\n${d.body.slice(0, 20000)}`,
    })),
    ...commands.map((c) => ({
      kind: "command" as const,
      id: c.id,
      title: c.title,
      shell: c.shell,
      cat: c.cat,
      pinned: !!c.pinned,
      text: c.code,
    })),
  ];
}
