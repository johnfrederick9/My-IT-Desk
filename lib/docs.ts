import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { CategoryId, Doc, DocType } from "@/lib/data";
import { isUuid } from "@/lib/ids";

// Reading docs. Every read checks the login first; Row Level Security in Supabase
// also makes sure only your own rows ever come back.

type DocRow = {
  id: string;
  type: DocType;
  cat: CategoryId | null;
  title: string;
  tags: string[];
  body: string;
  pinned: boolean;
  updated_at: string;
};

export const DOC_COLUMNS = "id, type, cat, title, tags, body, pinned, updated_at";
export const isDocId = isUuid;

export type { DocRow };

export function toDoc(r: DocRow): Doc {
  return {
    id: r.id,
    type: r.type,
    cat: r.cat ?? "",
    title: r.title,
    tags: r.tags ?? [],
    body: r.body,
    updated: r.updated_at,
    pinned: r.pinned,
  };
}

/** All your docs, newest edit first. Read once per page view, however many parts of the page ask. */
export const listDocs = cache(async function listDocs(): Promise<Doc[]> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("docs").select(DOC_COLUMNS).order("updated_at", { ascending: false }).limit(2000);
  if (error) throw new Error("Could not load docs.");
  return (data as DocRow[]).map(toDoc);
});

/** One doc, or null if it doesn't exist (or isn't yours). */
export async function getDoc(id: string): Promise<Doc | null> {
  if (!isDocId(id)) return null;
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("docs").select(DOC_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error("Could not load the doc.");
  return data ? toDoc(data as DocRow) : null;
}

/** How many docs you have (for the sidebar). */
export async function countDocs(): Promise<number> {
  await getCurrentUser();
  const supabase = await createClient();
  const { count, error } = await supabase.from("docs").select("id", { count: "exact", head: true });
  if (error) return 0;
  return count ?? 0;
}
