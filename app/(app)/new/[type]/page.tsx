import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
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
  if (type === "command") {
    return (
      <ComingSoon title="New command" phase="phase 4">
        Add your own command with a name, shell, category and whether it only checks or changes something.
      </ComingSoon>
    );
  }
  return <NewDoc type={type as DocType} />;
}
