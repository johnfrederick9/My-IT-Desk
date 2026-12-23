import { Suspense } from "react";
import type { Metadata } from "next";
import { CommandCard } from "@/components/cards";
import { DocCard } from "@/components/doc-card";
import { clearRecent } from "@/lib/mark-actions";
import { listRecent } from "@/lib/marks";

export const metadata: Metadata = { title: "Recent" };

export default function RecentPage() {
  return (
    <Suspense
      fallback={
        <>
          <Head />
          <p className="empty">Loading…</p>
        </>
      }
    >
      <Recent />
    </Suspense>
  );
}

function Head({ clear = false }: { clear?: boolean }) {
  return (
    <div className="pagehead row between">
      <div>
        <h1>Recent</h1>
        <p className="lead flush">Docs you opened and commands you copied, newest first.</p>
      </div>
      {clear && (
        <form action={clearRecent}>
          <button type="submit" className="btn">
            Clear
          </button>
        </form>
      )}
    </div>
  );
}

async function Recent() {
  const items = await listRecent();
  return (
    <>
      <Head clear={items.length > 0} />
      {items.length ? (
        <div className="grid">
          {items.map((i) =>
            i.kind === "doc" ? <DocCard key={i.doc.id} doc={i.doc} /> : <CommandCard key={i.cmd.id} cmd={i.cmd} />,
          )}
        </div>
      ) : (
        <p className="empty">Nothing opened yet. Open a doc or copy a command and it shows up here.</p>
      )}
    </>
  );
}
