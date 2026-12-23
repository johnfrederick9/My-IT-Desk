"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { CatHead } from "@/components/cards";
import { DocCard } from "@/components/doc-card";
import { CATEGORIES, DOC_TYPES, type Doc, type DocType } from "@/lib/data";

type Tab = DocType | "all";

/** Docs page body: type tabs, a quick filter, and the docs grouped by category. */
export function DocsBrowser({ docs, initialType }: { docs: Doc[]; initialType: Tab }) {
  const [type, setType] = useState<Tab>(initialType);
  const [q, setQ] = useState("");

  const query = q.trim().toLowerCase();
  const list = docs
    .filter((d) => type === "all" || d.type === type)
    .filter((d) => !query || `${d.title} ${d.body} ${d.tags.join(" ")}`.toLowerCase().includes(query));

  const groups = [
    ...CATEGORIES.map((c) => ({ cat: c, docs: list.filter((d) => d.cat === c.id) })),
    { cat: null, docs: list.filter((d) => !d.cat) },
  ].filter((g) => g.docs.length);

  const pick = (t: Tab) => {
    setType(t);
    // Keep the tab in the address, so Back and shared links land on the same tab.
    window.history.replaceState(null, "", t === "all" ? "/docs" : `/docs?type=${t}`);
  };

  const newHref = `/new/${type === "all" ? "guide" : type}`;
  const newLabel = type === "all" ? "doc" : DOC_TYPES[type].name.split(" /")[0].toLowerCase();

  return (
    <>
      <div className="pagehead row between">
        <div>
          <h1>Docs</h1>
          <p className="lead flush">Guides, troubleshooting, SOPs and quick notes. One place, one search.</p>
        </div>
        <Link className="btn primary" href={newHref}>
          <Icon name="plus" />
          New {newLabel}
        </Link>
      </div>

      <div className="tabs">
        <button type="button" className={type === "all" ? "on" : ""} onClick={() => pick("all")}>
          All · {docs.length}
        </button>
        {(Object.keys(DOC_TYPES) as DocType[]).map((k) => (
          <button key={k} type="button" className={type === k ? "on" : ""} onClick={() => pick(k)}>
            {DOC_TYPES[k].name} · {docs.filter((d) => d.type === k).length}
          </button>
        ))}
      </div>

      <div className="row filter">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter docs…" aria-label="Filter docs" />
      </div>

      {groups.length ? (
        groups.map((g) => (
          <div key={g.cat?.id ?? "other"} className="section">
            <div className="shead">
              <CatHead cat={g.cat} count={g.docs.length} />
            </div>
            <div className="grid">
              {g.docs.map((d) => (
                <DocCard key={d.id} doc={d} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <p className="empty">{docs.length ? "No docs match." : "No docs yet."}</p>
      )}
    </>
  );
}
