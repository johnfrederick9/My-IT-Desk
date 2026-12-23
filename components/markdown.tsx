import type { ReactNode } from "react";

// Safe markdown, ported from the mockup. It builds React elements (never raw HTML), so text in a
// note can't run scripts. Supported: ## headings, - lists, 1. steps, - [ ] checklists, ``` code ```,
// `code`, **bold** and [links](https://…) (http/https only).

type Block =
  | { kind: "h"; level: 2 | 3 | 4; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul" | "ol"; items: string[] }
  | { kind: "chk"; items: { index: number; done: boolean; text: string }[] }
  | { kind: "code"; text: string };

export function parseMarkdown(src: string): Block[] {
  const blocks: Block[] = [];
  let code: string[] | null = null;
  let checkIndex = 0;
  const last = () => blocks[blocks.length - 1];

  for (const line of src.split("\n")) {
    if (code) {
      if (/^```/.test(line)) {
        blocks.push({ kind: "code", text: code.join("\n") });
        code = null;
      } else code.push(line);
      continue;
    }
    if (/^```/.test(line)) {
      code = [];
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{1,3}) (.*)/))) {
      blocks.push({ kind: "h", level: (m[1].length + 1) as 2 | 3 | 4, text: m[2] });
    } else if ((m = line.match(/^\s*[-*] \[( |x|X)\] ?(.*)/))) {
      const item = { index: checkIndex++, done: m[1] !== " ", text: m[2] };
      const b = last();
      if (b?.kind === "chk") b.items.push(item);
      else blocks.push({ kind: "chk", items: [item] });
    } else if ((m = line.match(/^\s*[-*] (.*)/)) || (m = line.match(/^\s*\d+\. (.*)/))) {
      const kind = /^\s*\d+\. /.test(line) ? "ol" : "ul";
      const b = last();
      if (b?.kind === kind) b.items.push(m[1]);
      else blocks.push({ kind, items: [m[1]] });
    } else if (line.trim()) {
      blocks.push({ kind: "p", text: line });
    } else {
      // A blank line ends the current list, so the next list starts fresh.
      blocks.push({ kind: "p", text: "" });
    }
  }
  if (code) blocks.push({ kind: "code", text: code.join("\n") });
  return blocks.filter((b) => !(b.kind === "p" && !b.text));
}

/** Number of checklist steps in a doc. */
export const countChecks = (src: string) => (src.match(/^\s*[-*] \[( |x|X)\]/gm) ?? []).length;

/** `code`, **bold** and [text](https://link). Everything else stays plain text. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let at = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const key = m.index;
    if (m[1] !== undefined) out.push(<code key={key}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<b key={key}>{m[2]}</b>);
    else
      out.push(
        <a key={key} href={m[4]} target="_blank" rel="noopener noreferrer nofollow">
          {m[3]}
        </a>,
      );
    at = re.lastIndex;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

export function Markdown({
  src,
  checks,
  onToggle,
}: {
  src: string;
  /** Ticks saved on this device, by step number. */
  checks?: Record<number, boolean>;
  /** Given on the doc page; the editor preview leaves it out, so boxes are read-only there. */
  onToggle?: (index: number, done: boolean) => void;
}) {
  const blocks = parseMarkdown(src);
  if (!blocks.length) return <p className="empty">Nothing written yet.</p>;

  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "h": {
            const H = `h${b.level}` as const;
            return <H key={i}>{inline(b.text)}</H>;
          }
          case "p":
            return <p key={i}>{inline(b.text)}</p>;
          case "ul":
            return <ul key={i}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>;
          case "ol":
            return <ol key={i}>{b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ol>;
          case "code":
            return (
              <pre key={i}>
                <code>{b.text}</code>
              </pre>
            );
          case "chk":
            return (
              <div key={i} className="checklist">
                {b.items.map((it) => {
                  const done = checks?.[it.index] ?? it.done;
                  return (
                    <label key={it.index} className="chk">
                      <input
                        type="checkbox"
                        checked={done}
                        disabled={!onToggle}
                        onChange={(e) => onToggle?.(it.index, e.target.checked)}
                      />
                      <span>{it.text ? inline(it.text) : "\u00a0"}</span>
                    </label>
                  );
                })}
              </div>
            );
        }
      })}
    </>
  );
}
