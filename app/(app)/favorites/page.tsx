import { Suspense } from "react";
import type { Metadata } from "next";
import { CatHead, CommandCard } from "@/components/cards";
import { DocCard } from "@/components/doc-card";
import { listCommands } from "@/lib/commands";
import { listDocs } from "@/lib/docs";
import { CATEGORIES } from "@/lib/data";

export const metadata: Metadata = { title: "Favorites" };

export default function FavoritesPage() {
  return (
    <>
      <div className="pagehead">
        <h1>Favorites</h1>
        <p className="lead">
          Click <span className="star on inline">★</span> on a doc or a command to pin it here.
        </p>
      </div>
      <Suspense fallback={<p className="empty">Loading…</p>}>
        <Pinned />
      </Suspense>
    </>
  );
}

async function Pinned() {
  const [docs, cmds] = await Promise.all([listDocs(), listCommands()]);
  const pinnedDocs = docs.filter((d) => d.pinned);
  const pinnedCmds = cmds.filter((c) => c.pinned);
  if (!pinnedDocs.length && !pinnedCmds.length) return <p className="empty">Nothing pinned yet.</p>;

  const groups = [
    ...CATEGORIES.map((cat) => ({
      cat,
      docs: pinnedDocs.filter((d) => d.cat === cat.id),
      cmds: pinnedCmds.filter((c) => c.cat === cat.id),
    })),
    { cat: null, docs: pinnedDocs.filter((d) => !d.cat), cmds: pinnedCmds.filter((c) => !c.cat) },
  ].filter((g) => g.docs.length + g.cmds.length);

  return groups.map((g) => (
    <div key={g.cat?.id ?? "other"} className="section">
      <div className="shead">
        <CatHead cat={g.cat} count={g.docs.length + g.cmds.length} />
      </div>
      <div className="grid">
        {g.docs.map((d) => (
          <DocCard key={d.id} doc={d} />
        ))}
        {g.cmds.map((c) => (
          <CommandCard key={c.id} cmd={c} />
        ))}
      </div>
    </div>
  ));
}
