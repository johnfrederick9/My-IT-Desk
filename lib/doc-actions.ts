"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isDocId } from "@/lib/docs";
import { CATEGORIES, DOCS, DOC_TYPES } from "@/lib/data";

// Saving docs. Every action checks the login itself and validates the input on the server,
// so nothing the browser sends is trusted as-is.

const DocInput = z.object({
  type: z.enum(Object.keys(DOC_TYPES) as [string, ...string[]]),
  cat: z.union([z.enum(CATEGORIES.map((c) => c.id) as [string, ...string[]]), z.literal("")]),
  title: z.string().max(200),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  body: z.string().max(200000),
});

export type DocInput = z.infer<typeof DocInput>;
export type SaveResult = { ok: true; id: string; updated: string } | { ok: false; error: string };

/** Creates the doc when id is null, otherwise updates it. Called by the editor's auto-save. */
export async function saveDoc(id: string | null, input: DocInput): Promise<SaveResult> {
  await getCurrentUser();
  const parsed = DocInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some fields are too long or not allowed." };
  if (id !== null && !isDocId(id)) return { ok: false, error: "Unknown doc." };

  const row = { ...parsed.data, cat: parsed.data.cat || null };
  const supabase = await createClient();
  const query = id
    ? supabase.from("docs").update(row).eq("id", id).select("id, updated_at").maybeSingle()
    : supabase.from("docs").insert(row).select("id, updated_at").single();
  const { data, error } = await query;

  if (error || !data) {
    console.warn("Doc save failed:", error?.code ?? "no row");
    return { ok: false, error: id && !error ? "This doc no longer exists." : "Could not save. Retrying…" };
  }
  return { ok: true, id: data.id, updated: data.updated_at };
}

export async function deleteDoc(id: string) {
  await getCurrentUser();
  if (!isDocId(id)) redirect("/docs");
  const supabase = await createClient();
  const { error } = await supabase.from("docs").delete().eq("id", id);
  if (error) throw new Error("Could not delete the doc.");
  redirect("/docs");
}

/** Copies the 10 sample docs from the mockup into your account (only offered when you have no docs). */
export async function addSampleDocs() {
  await getCurrentUser();
  const supabase = await createClient();
  const { count } = await supabase.from("docs").select("id", { count: "exact", head: true });
  if (!count) {
    const rows = DOCS.map((d) => ({ type: d.type, cat: d.cat || null, title: d.title, tags: d.tags, body: d.body }));
    const { error } = await supabase.from("docs").insert(rows);
    if (error) throw new Error("Could not add the sample docs.");
  }
  redirect("/docs");
}
