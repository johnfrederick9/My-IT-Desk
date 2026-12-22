import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/coming-soon";
import { CATEGORIES, category } from "@/lib/data";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/category/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: category(id)?.name ?? "Category" };
}

export default async function CategoryPage({ params }: PageProps<"/category/[id]">) {
  const { id } = await params;
  const cat = category(id);
  if (!cat) notFound();
  return (
    <ComingSoon title={cat.name} phase="phase 3">
      All docs, tools and commands in {cat.name}, with commands split by Command Prompt, PowerShell and Linux.
    </ComingSoon>
  );
}
