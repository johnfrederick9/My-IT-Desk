import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { TimeAgo } from "@/components/client-time";
import { DeleteDocButton, DocBody } from "@/components/doc-view";
import { MarkViewed, PinButton } from "@/components/pin-button";
import { getDoc } from "@/lib/docs";
import { category, DOC_TYPES } from "@/lib/data";
import { tint } from "@/lib/ui";

export const metadata: Metadata = { title: "Doc" };

export default function DocPage({ params }: PageProps<"/docs/[id]">) {
  return (
    <Suspense fallback={<p className="empty">Loading…</p>}>
      <DocView params={params} />
    </Suspense>
  );
}

async function DocView({ params }: { params: PageProps<"/docs/[id]">["params"] }) {
  const { id } = await params;
  const d = await getDoc(id);
  if (!d) notFound();
  const type = DOC_TYPES[d.type];
  const cat = category(d.cat);

  return (
    <div className="narrow">
      <div className="crumb">
        <Link href="/docs">Docs</Link> / <Link href={`/docs?type=${d.type}`}>{type.name}</Link>
      </div>
      <div className="row between doctitle">
        <h1>{d.title || "Untitled"}</h1>
        <div className="row tight">
          <PinButton kind="doc" id={d.id} pinned={!!d.pinned} className="big" />
          <Link className="btn primary" href={`/docs/${d.id}/edit`}>
            <Icon name="edit" />
            Edit
          </Link>
        </div>
      </div>
      <MarkViewed kind="doc" id={d.id} />
      <DocBody
        id={d.id}
        body={d.body}
        side={
          <>
            <div className="card kv">
              <div>
                <small>Type</small>
                <span className="badge" style={tint(type.color)}>
                  {type.name}
                </span>
              </div>
              <div>
                <small>Category</small>
                {cat ? <Link href={`/category/${cat.id}`}>{cat.name}</Link> : <span className="faint">None</span>}
              </div>
              {d.tags.length > 0 && (
                <div>
                  <small>Tags</small>
                  <div className="row tight">
                    {d.tags.map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <small>Last edited</small>
                <TimeAgo iso={d.updated} />
              </div>
            </div>
            <DeleteDocButton id={d.id} className="full" />
          </>
        }
      />
    </div>
  );
}
