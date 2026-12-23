import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { DocsBrowser } from "@/components/docs-browser";
import { listDocs } from "@/lib/docs";
import { addSampleDocs } from "@/lib/doc-actions";
import { DOC_TYPES, type DocType } from "@/lib/data";

export const metadata: Metadata = { title: "Docs" };

export default function DocsPage({ searchParams }: PageProps<"/docs">) {
  return (
    <Suspense fallback={<p className="empty">Loading docs…</p>}>
      <Docs searchParams={searchParams} />
    </Suspense>
  );
}

async function Docs({ searchParams }: { searchParams: PageProps<"/docs">["searchParams"] }) {
  const [docs, sp] = await Promise.all([listDocs(), searchParams]);
  const t = typeof sp.type === "string" && sp.type in DOC_TYPES ? (sp.type as DocType) : "all";
  if (!docs.length) return <EmptyDocs />;
  return <DocsBrowser docs={docs} initialType={t} />;
}

function EmptyDocs() {
  return (
    <div className="narrow">
      <div className="pagehead">
        <h1>Docs</h1>
        <p className="lead">No docs yet. Start one below, or copy in the 10 sample docs from the mockup to try things out.</p>
      </div>
      <div className="row">
        {(Object.keys(DOC_TYPES) as DocType[]).map((k) => (
          <Link key={k} className="btn" href={`/new/${k}`}>
            <span style={{ color: DOC_TYPES[k].color, display: "flex" }}>
              <Icon name={DOC_TYPES[k].icon as IconName} />
            </span>
            New {DOC_TYPES[k].name.split(" /")[0].toLowerCase()}
          </Link>
        ))}
      </div>
      <form action={addSampleDocs} className="section">
        <button type="submit" className="btn primary">
          Add the 10 sample docs
        </button>
        <p className="hint">You can edit or delete them afterwards like any other doc.</p>
      </form>
    </div>
  );
}
