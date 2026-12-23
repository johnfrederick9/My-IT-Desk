import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { NewDoc } from "@/components/new-doc";
import { DOC_TYPES, type DocType } from "@/lib/data";

const NEW_TYPES = [...Object.keys(DOC_TYPES), "command"];

export function generateStaticParams() {
  return NEW_TYPES.map((type) => ({ type }));
}

export const metadata: Metadata = { title: "New" };

export default async function NewPage({ params }: PageProps<"/new/[type]">) {
  const { type } = await params;
  if (!NEW_TYPES.includes(type)) notFound();
  // New commands are added right on the Command Library page.
  if (type === "command") redirect("/commands?add=1");
  return <NewDoc type={type as DocType} />;
}
