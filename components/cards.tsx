import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { SHELLS, type Category, type Command, type Tool } from "@/lib/data";
import { tint } from "@/lib/ui";

/** Section heading with the category icon and a count, like the mockup's catHead. */
export function CatHead({ cat, count }: { cat: Category | null; count: number }) {
  return (
    <h2>
      {cat && (
        <span className="ic sm" style={tint(cat.color)}>
          <Icon name={cat.id as IconName} />
        </span>
      )}
      {cat ? cat.name : "Other"}
      <span className="n">{count}</span>
    </h2>
  );
}

// Commands become editable in phase 4; until then a card opens the Command Library.
export function CommandCard({ cmd }: { cmd: Command }) {
  return (
    <Link className="card item" href="/commands">
      <div className="row1">
        <span className="ic" style={tint("#64748b")}>
          <Icon name="term" />
        </span>
        <span className="badge shell">{SHELLS[cmd.shell].name}</span>
      </div>
      <h3>{cmd.title}</h3>
      <p className="mono">{cmd.code.split("\n")[0]}</p>
      <div className="meta">{cmd.risk === "read" ? "only checks" : "changes something"}</div>
    </Link>
  );
}

// Tools get their own pages in phase 6; until then a card opens Tools & Utilities.
export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link className="card item" href="/tools">
      <div className="row1">
        <span className="ic" style={tint("#1677C8")}>
          <Icon name="tools" />
        </span>
        <span className="badge" style={tint("#1677C8")}>
          Tool
        </span>
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.desc}</p>
      <div className="meta">open tool →</div>
    </Link>
  );
}
