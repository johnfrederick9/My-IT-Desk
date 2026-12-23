"use client";

import { useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import { Markdown, countChecks } from "@/components/markdown";
import { deleteDoc } from "@/lib/doc-actions";

// Checklist ticks are kept on this device (like the mockup), per doc, under "mid_checks".
const KEY = "mid_checks";
type Ticks = Record<string, Record<number, boolean>>;

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("mid-checks", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("mid-checks", cb);
  };
}
const readRaw = () => localStorage.getItem(KEY) ?? "{}";

function parse(raw: string): Ticks {
  try {
    return JSON.parse(raw) as Ticks;
  } catch {
    return {};
  }
}
function write(all: Ticks) {
  localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event("mid-checks"));
}

/** The doc body with tickable checklist steps, plus the progress ring beside it. */
export function DocBody({ id, body, side }: { id: string; body: string; side: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "{}");
  const ticks = parse(raw)[id] ?? {};
  const total = countChecks(body);

  // Steps already ticked in the text ("- [x]") count as done unless changed on this device.
  const defaults = [...body.matchAll(/^\s*[-*] \[( |x|X)\]/gm)].map((m) => m[1] !== " ");
  const done = defaults.filter((d, i) => ticks[i] ?? d).length;

  const toggle = (index: number, value: boolean) => {
    const all = parse(readRaw());
    write({ ...all, [id]: { ...all[id], [index]: value } });
  };
  const reset = () => {
    const all = parse(readRaw());
    write({ ...all, [id]: Object.fromEntries(defaults.map((_, i) => [i, false])) });
  };

  return (
    <div className="doclayout">
      <div className="card md">
        <Markdown src={body} checks={ticks} onToggle={toggle} />
      </div>
      <div className="side">
        {total > 0 && (
          <div className="card">
            <div className="ring">
              <svg viewBox="0 0 36 36">
                <circle className="bgc" cx="18" cy="18" r="15.9" fill="none" strokeWidth="3.5" />
                <circle
                  className="fg"
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="100 100"
                  strokeDashoffset={100 - (done / total) * 100}
                />
              </svg>
              <div>
                <b>
                  {done} / {total}
                </b>
                <small>steps done</small>
              </div>
            </div>
            <button type="button" className="btn full" onClick={reset}>
              Reset steps
            </button>
          </div>
        )}
        {side}
      </div>
    </div>
  );
}

/** Delete with a second click to confirm, so it can't happen by accident. */
export function DeleteDocButton({ id, className = "" }: { id: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={`btn danger ${armed ? "armed" : ""} ${className}`}
      disabled={busy}
      onBlur={() => setArmed(false)}
      onClick={async () => {
        if (!armed) return setArmed(true);
        setBusy(true);
        await deleteDoc(id);
      }}
    >
      <Icon name="trash" />
      {busy ? "Deleting…" : armed ? "Click again to delete" : "Delete doc"}
    </button>
  );
}
