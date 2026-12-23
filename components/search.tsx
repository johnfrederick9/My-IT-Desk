"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { searchIndex, type SearchItem } from "@/lib/mark-actions";
import { CATEGORIES, DOC_TYPES, SHELLS, TOOLS, category, type CategoryId } from "@/lib/data";
import { tint } from "@/lib/ui";

const OPEN_EVENT = "mid-search";

/** Opens the search box from anywhere (top bar, dashboard). Ctrl K does the same. */
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

export function SearchButton({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={openSearch}>
      {children}
    </button>
  );
}

type Hit = {
  key: string;
  kind: "Doc" | "Command" | "Tool" | "Category";
  title: string;
  href: string;
  icon: IconName;
  color: string;
  cat: CategoryId | "";
  label: string; // shown on the right: type or shell
  text: string; // searched, and used for the "found in" line
  pinned: boolean;
};

function toHits(index: SearchItem[]): Hit[] {
  return [
    ...index.map((i): Hit =>
      i.kind === "doc"
        ? {
            key: `d:${i.id}`,
            kind: "Doc",
            title: i.title,
            href: `/docs/${i.id}`,
            icon: DOC_TYPES[i.type].icon as IconName,
            color: DOC_TYPES[i.type].color,
            cat: i.cat,
            label: DOC_TYPES[i.type].name,
            text: i.text,
            pinned: i.pinned,
          }
        : {
            key: `c:${i.id}`,
            kind: "Command",
            title: i.title,
            href: `/commands#c-${i.id}`,
            icon: "term",
            color: "#64748b",
            cat: i.cat,
            label: SHELLS[i.shell].name,
            text: i.text,
            pinned: i.pinned,
          },
    ),
    ...TOOLS.map(
      (t): Hit => ({
        key: `t:${t.id}`,
        kind: "Tool",
        title: t.name,
        href: "/tools",
        icon: "tools",
        color: "#1677C8",
        cat: t.cat,
        label: "Tool",
        text: t.desc,
        pinned: false,
      }),
    ),
    ...CATEGORIES.map(
      (c): Hit => ({
        key: `k:${c.id}`,
        kind: "Category",
        title: c.name,
        href: `/category/${c.id}`,
        icon: c.id as IconName,
        color: c.color,
        cat: "",
        label: "Category",
        text: "",
        pinned: false,
      }),
    ),
  ];
}

/** Every word has to appear somewhere; matches in the title rank first. */
function find(hits: Hit[], query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    // Nothing typed yet: pinned items first, then your latest docs.
    return [...hits.filter((h) => h.pinned), ...hits.filter((h) => h.kind === "Doc" && !h.pinned)].slice(0, 10);
  }
  const scored: { hit: Hit; score: number }[] = [];
  for (const hit of hits) {
    const title = hit.title.toLowerCase();
    const all = `${title} ${hit.label} ${category(hit.cat)?.name ?? ""} ${hit.text}`.toLowerCase();
    if (!words.every((w) => all.includes(w))) continue;
    let score = words.filter((w) => title.includes(w)).length * 10;
    if (title.startsWith(words[0])) score += 5;
    if (hit.pinned) score += 2;
    scored.push({ hit, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 40).map((s) => s.hit);
}

/** For matches outside the title: the bit of text around the first word found. */
function foundIn(hit: Hit, query: string): string {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const title = hit.title.toLowerCase();
  const word = words.find((w) => !title.includes(w));
  if (!word) return "";
  const at = hit.text.toLowerCase().indexOf(word);
  if (at < 0) return "";
  const start = Math.max(0, at - 30);
  const line = hit.text.slice(start, at + word.length + 50).replace(/\s+/g, " ").trim();
  return (start > 0 ? "…" : "") + line + "…";
}

/** The Ctrl K search box. Lives once in the app frame. */
export function SearchPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [hits, setHits] = useState<Hit[]>(() => toHits([]));
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Ctrl K (or ⌘K) and the search buttons open it.
  useEffect(() => {
    const show = () => {
      setOpen(true);
      setQ("");
      setSel(0);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Each time it opens, load a fresh copy of your docs and commands.
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    let live = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows "Loading" while the list comes in
    setLoading(true);
    searchIndex()
      .then((index) => live && setHits(toHits(index)))
      .catch(() => {})
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [open]);

  // Keep the highlighted result in view when moving with the arrow keys.
  useEffect(() => {
    list.current?.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  if (!open) return null;

  const results = find(hits, q);
  const close = () => setOpen(false);
  const go = (h: Hit) => {
    close();
    router.push(h.href);
  };

  return (
    <div className="pal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palbox" role="dialog" aria-modal="true" aria-label="Search">
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSel((s) => Math.min(s + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSel((s) => Math.max(s - 1, 0));
            } else if (e.key === "Enter" && results[sel]) {
              e.preventDefault();
              go(results[sel]);
            } else if (e.key === "Escape") {
              close();
            }
          }}
          placeholder="Search docs, commands, tools… (error messages work too)"
          aria-label="Search"
          autoComplete="off"
          spellCheck={false}
        />
        <div className="palres" ref={list}>
          {!q.trim() && results.length > 0 && <div className="palsec">{loading ? "Loading…" : "Pinned and latest"}</div>}
          {results.map((h, i) => {
            const cat = category(h.cat);
            const more = q.trim() ? foundIn(h, q) : "";
            return (
              <Link
                key={h.key}
                href={h.href}
                className={i === sel ? "sel" : ""}
                onMouseMove={() => i !== sel && setSel(i)}
                onClick={close}
              >
                <span className="ic" style={tint(h.color)}>
                  <Icon name={h.icon} />
                </span>
                <span className="paltext">
                  <span className="paltitle">
                    {h.pinned && <span className="pinmark">★</span>}
                    {h.title}
                  </span>
                  {more && <span className="palmore">{more}</span>}
                </span>
                <small>
                  {h.label}
                  {cat ? ` · ${cat.short}` : ""}
                </small>
              </Link>
            );
          })}
          {q.trim() && !results.length && (
            <p className="empty">
              {loading ? "Loading…" : (
                <>
                  Nothing found. Try another word, or{" "}
                  <Link href="/new/note" onClick={close}>
                    write a quick note
                  </Link>
                  .
                </>
              )}
            </p>
          )}
        </div>
        <div className="palfoot">
          <span>↑↓ move</span>
          <span>Enter open</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
}
