"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { CATEGORIES, COMMANDS, DOCS, DOC_TYPES, TOOLS } from "@/lib/data";
import { tint } from "@/lib/ui";

const WORKSPACE: { href: string; icon: IconName; label: string; count?: number }[] = [
  { href: "/", icon: "dash", label: "Dashboard" },
  { href: "/docs", icon: "docs", label: "Docs", count: DOCS.length },
  { href: "/commands", icon: "term", label: "Command Library", count: COMMANDS.length },
  { href: "/tools", icon: "tools", label: "Tools & Utilities", count: TOOLS.length },
  { href: "/favorites", icon: "star", label: "Favorites" },
  { href: "/recent", icon: "recent", label: "Recent" },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

export function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sidebar">
      <Link className="brand" href="/">
        <span className="logo">
          <Icon name="logo" />
        </span>
        <span>
          <b>MyITDesk</b>
          <small>Your Personal IT Workspace.</small>
        </span>
      </Link>

      <NewMenu />

      <nav className="nav">
        <div className="sec">Workspace</div>
        {WORKSPACE.map((w) => (
          <Link key={w.href} href={w.href} className={isActive(pathname, w.href) ? "active" : ""}>
            <Icon name={w.icon} />
            {w.label}
            {w.count !== undefined && <span className="cnt">{w.count}</span>}
          </Link>
        ))}

        <div className="sec">Categories</div>
        {CATEGORIES.map((c) => {
          const href = `/category/${c.id}`;
          return (
            <Link key={c.id} href={href} className={isActive(pathname, href) ? "active" : ""}>
              <span className="dot" style={{ background: c.color, margin: "0 5px" }} />
              {c.name}
            </Link>
          );
        })}
      </nav>

      <div className="sidefoot">
        <div className="private">
          <Icon name="lock" />
          <span>
            <b>Private workspace</b>
            <br />
            Login and online saving come in phase 2.
          </span>
        </div>
        <span className="motto">Find it. Understand it. Fix it. Document it.</span>
      </div>
    </aside>
  );
}

/** "+ New" button with a small menu: one entry per doc type, plus Command. */
function NewMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="newmenu" ref={box}>
      <button type="button" className="newbtn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon name="plus" />
        New
      </button>
      {open && (
        <div className="drop" onClick={() => setOpen(false)}>
          {Object.entries(DOC_TYPES).map(([id, t]) => (
            <Link key={id} href={`/new/${id}`}>
              <span className="ic" style={{ ...tint(t.color), width: 28, height: 28 }}>
                <Icon name={t.icon as IconName} />
              </span>
              {t.name}
            </Link>
          ))}
          <Link href="/new/command">
            <span className="ic" style={{ ...tint("#64748b"), width: 28, height: 28 }}>
              <Icon name="term" />
            </span>
            Command
          </Link>
        </div>
      )}
    </div>
  );
}
