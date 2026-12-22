import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { TimeAgo } from "@/components/client-time";
import { category, DOC_TYPES, type Doc } from "@/lib/data";
import { tint } from "@/lib/ui";

/** First lines of a doc as plain text, for the card preview. */
export function snippet(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, "")
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.replace(/^\s*([-*] (\[[ xX]\] )?|\d+\. )/, "").replace(/[*`]/g, "").trim())
    .filter(Boolean)
    .join(" · ")
    .slice(0, 140);
}

// Doc pages arrive in phase 3; until then a card opens the Docs page.
export function DocCard({ doc }: { doc: Doc }) {
  const type = DOC_TYPES[doc.type];
  const cat = category(doc.cat);
  const text = snippet(doc.body);
  return (
    <Link className="card item" href="/docs">
      <div className="row1">
        <span className="ic" style={tint(type.color)}>
          <Icon name={type.icon as IconName} />
        </span>
        <span className="badge" style={tint(type.color)}>
          {type.name}
        </span>
      </div>
      <h3>{doc.title || "Untitled"}</h3>
      {text && <p>{text}</p>}
      <div className="meta">
        {cat && (
          <>
            <span className="dot" style={{ background: cat.color }} />
            {cat.short} ·
          </>
        )}{" "}
        edited <TimeAgo iso={doc.updated} />
      </div>
    </Link>
  );
}
