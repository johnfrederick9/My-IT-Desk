import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";
import { CommandCard, ToolCard } from "@/components/cards";
import { DocCard } from "@/components/doc-card";
import { listCommands } from "@/lib/commands";
import { listDocs } from "@/lib/docs";
import { CATEGORIES, SHELLS, TOOLS, category, type Category, type Shell } from "@/lib/data";
import { tint } from "@/lib/ui";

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

  const tools = TOOLS.filter((t) => t.cat === cat.id);

  return (
    <>
      <div className="pagehead row cathead">
        <span className="ic xl" style={tint(cat.color)}>
          <Icon name={cat.id as IconName} />
        </span>
        <div>
          <h1 className="flush">{cat.name}</h1>
          <Suspense fallback={<span className="muted">&nbsp;</span>}>
            <ItemCount cat={cat} extra={tools.length} />
          </Suspense>
        </div>
      </div>

      <div className="section">
        <div className="shead">
          <h2>Docs</h2>
          <Link href={`/new/guide`}>+ new doc</Link>
        </div>
        <Suspense fallback={<p className="empty">Loading docs…</p>}>
          <CatDocs cat={cat} />
        </Suspense>
      </div>

      {tools.length > 0 && (
        <div className="section">
          <div className="shead">
            <h2>Tools</h2>
          </div>
          <div className="grid">
            {tools.map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        <CatCommands cat={cat} />
      </Suspense>
    </>
  );
}

async function CatDocs({ cat }: { cat: Category }) {
  const docs = (await listDocs()).filter((d) => d.cat === cat.id);
  if (!docs.length) return <p className="empty">No docs in {cat.name} yet.</p>;
  return (
    <div className="grid">
      {docs.map((d) => (
        <DocCard key={d.id} doc={d} />
      ))}
    </div>
  );
}

async function CatCommands({ cat }: { cat: Category }) {
  const cmds = (await listCommands()).filter((c) => c.cat === cat.id);
  if (!cmds.length) return null;
  return (
    <div className="section">
      <div className="shead">
        <h2>
          Commands<span className="n">{cmds.length}</span>
        </h2>
        <Link href="/commands">open Command Library →</Link>
      </div>
      {(Object.keys(SHELLS) as Shell[])
        .filter((s) => cmds.some((c) => c.shell === s))
        .map((s) => {
          const list = cmds.filter((c) => c.shell === s);
          return (
            <div key={s}>
              <div className="subhead">
                <span className="badge shell">{SHELLS[s].name}</span>
                <span>{list.length}</span>
              </div>
              <div className="grid">
                {list.map((c) => (
                  <CommandCard key={c.id} cmd={c} />
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
}

async function ItemCount({ cat, extra }: { cat: Category; extra: number }) {
  const [docs, cmds] = await Promise.all([listDocs(), listCommands()]);
  const n = docs.filter((d) => d.cat === cat.id).length + cmds.filter((c) => c.cat === cat.id).length + extra;
  return (
    <span className="muted">
      {n} {n === 1 ? "item" : "items"}
    </span>
  );
}
