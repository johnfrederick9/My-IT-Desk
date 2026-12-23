import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocEditor } from "@/components/doc-editor";
import { getDoc } from "@/lib/docs";

export const metadata: Metadata = { title: "Edit doc" };

export default function EditDocPage({ params }: PageProps<"/docs/[id]/edit">) {
  return (
    <Suspense fallback={<p className="empty">Loading…</p>}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: PageProps<"/docs/[id]/edit">["params"] }) {
  const { id } = await params;
  const d = await getDoc(id);
  if (!d) notFound();
  return <DocEditor key={d.id} id={d.id} initial={{ type: d.type, cat: d.cat, title: d.title, tags: d.tags, body: d.body }} />;
}
