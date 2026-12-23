import { Suspense } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { Greeting } from "@/components/client-time";
import { DocCard } from "@/components/doc-card";
import { SearchButton } from "@/components/search";
import { CATEGORIES, DOC_TYPES, TOOLS, type DocType } from "@/lib/data";
import { listCommands } from "@/lib/commands";
import { listDocs } from "@/lib/docs";
import { tint } from "@/lib/ui";

const QUICK_LABEL: Record<DocType, string> = {
  guide: "New guide",
  trouble: "New troubleshooting",
  sop: "New checklist",
  note: "New quick note",
};

export default function Dashboard() {
  return (
    <>
      <div className="hero">
        <div className="hi">
          <Greeting />
        </div>
        <h1>What are we fixing today?</h1>
        <div className="steps4">
          <span>Find it</span>
          <i>→</i>
          <span>Understand it</span>
          <i>→</i>
          <span>Fix it</span>
          <i>→</i>
          <span>Document it</span>
        </div>
        <SearchButton className="bigsearch">
          <Icon name="search" />
          <span>Search by error message, keyword or category…</span>
          <kbd>Ctrl K</kbd>
        </SearchButton>
        <div className="quick">
          {(Object.keys(DOC_TYPES) as DocType[]).map((id) => (
            <Link key={id} className="btn" href={`/new/${id}`}>
              <span style={{ color: DOC_TYPES[id].color, display: "flex" }}>
                <Icon name={DOC_TYPES[id].icon as IconName} />
              </span>
              {QUICK_LABEL[id]}
            </Link>
          ))}
        </div>
      </div>

      <Suspense fallback={<div className="stats placeholder" />}>
        <DashboardData />
      </Suspense>
    </>
  );
}

/** The parts that come from your saved docs and commands. */
async function DashboardData() {
  const [docs, commands] = await Promise.all([listDocs(), listCommands()]);
  const latest = docs.slice(0, 5);
  const itemsIn = (cat: string) =>
    docs.filter((d) => d.cat === cat).length +
    commands.filter((c) => c.cat === cat).length +
    TOOLS.filter((t) => t.cat === cat).length;

  const pinned = docs.filter((d) => d.pinned).length + commands.filter((c) => c.pinned).length;
  const stats = [
    { label: "Docs", value: docs.length, href: "/docs" },
    { label: "Commands", value: commands.length, href: "/commands" },
    { label: "Tools", value: TOOLS.length, href: "/tools" },
    { label: "Pinned", value: pinned, href: "/favorites" },
  ];

  return (
    <>
      <div className="stats">
        {stats.map((s) => (
          <Link key={s.label} className="card stat" href={s.href}>
            <small>{s.label}</small>
            <b>{s.value}</b>
          </Link>
        ))}
      </div>

      <div className="section">
        <div className="shead">
          <h2>Latest docs</h2>
          <Link href="/docs">all docs →</Link>
        </div>
        {latest.length ? (
          <div className="grid">
            {latest.map((d) => (
              <DocCard key={d.id} doc={d} />
            ))}
          </div>
        ) : (
          <p className="empty">
            No docs yet. Use the buttons above to write your first one, or <Link href="/docs">add the sample docs</Link>.
          </p>
        )}
      </div>

      <div className="section">
        <div className="shead">
          <h2>Browse by category</h2>
        </div>
        <div className="grid">
          {CATEGORIES.map((c) => {
            const n = itemsIn(c.id);
            return (
              <Link key={c.id} className="card item catcard" href={`/category/${c.id}`}>
                <span className="ic" style={tint(c.color)}>
                  <Icon name={c.id as IconName} />
                </span>
                <span>
                  <b>{c.name}</b>
                  <small>
                    {n} {n === 1 ? "item" : "items"}
                  </small>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
