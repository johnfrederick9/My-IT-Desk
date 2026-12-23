"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { COMMAND_COLUMNS, toCommand } from "@/lib/commands";
import { isUuid } from "@/lib/ids";
import { CATEGORIES, COMMANDS, SHELLS, type Command } from "@/lib/data";

// Saving commands. Every action checks the login and validates the input on the server.

const CommandInput = z.object({
  title: z.string().trim().min(1, "Add a name.").max(200, "The name is too long."),
  shell: z.enum(Object.keys(SHELLS) as [string, ...string[]]),
  cat: z.union([z.enum(CATEGORIES.map((c) => c.id) as [string, ...string[]]), z.literal("")]),
  risk: z.enum(["read", "change"]),
  code: z
    .string()
    .transform((s) => s.replace(/\s+$/, ""))
    .pipe(z.string().min(1, "Add the command.").max(20000, "The command is too long.")),
});

export type CommandInput = z.input<typeof CommandInput>;
export type CommandResult = { ok: true; command: Command } | { ok: false; error: string };

/** Adds the command when id is null, otherwise updates it. */
export async function saveCommand(id: string | null, input: CommandInput): Promise<CommandResult> {
  await getCurrentUser();
  const parsed = CommandInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
  if (id !== null && !isUuid(id)) return { ok: false, error: "Unknown command." };

  const row = { ...parsed.data, cat: parsed.data.cat || null };
  const supabase = await createClient();
  const query = id
    ? supabase.from("commands").update(row).eq("id", id).select(COMMAND_COLUMNS).maybeSingle()
    : supabase.from("commands").insert(row).select(COMMAND_COLUMNS).single();
  const { data, error } = await query;

  if (error || !data) {
    console.warn("Command save failed:", error?.code ?? "no row");
    return { ok: false, error: id && !error ? "This command no longer exists." : "Could not save. Try again." };
  }
  return { ok: true, command: toCommand(data) };
}

export async function deleteCommand(id: string): Promise<{ ok: boolean }> {
  await getCurrentUser();
  if (!isUuid(id)) return { ok: false };
  const supabase = await createClient();
  const { error } = await supabase.from("commands").delete().eq("id", id);
  if (error) console.warn("Command delete failed:", error.code);
  return { ok: !error };
}

/** Copies the sample commands from the mockup into your account (only offered when you have none). */
export async function addSampleCommands() {
  await getCurrentUser();
  const supabase = await createClient();
  const { count } = await supabase.from("commands").select("id", { count: "exact", head: true });
  if (!count) {
    const rows = COMMANDS.map((c) => ({ title: c.title, cat: c.cat || null, shell: c.shell, risk: c.risk, code: c.code }));
    const { error } = await supabase.from("commands").insert(rows);
    if (error) throw new Error("Could not add the sample commands.");
  }
  redirect("/commands");
}
