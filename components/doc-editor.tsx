"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icon";
import { Markdown } from "@/components/markdown";
import { DeleteDocButton } from "@/components/doc-view";
import { saveDoc, type DocInput } from "@/lib/doc-actions";
import { CATEGORIES, DOC_TYPES, type DocType } from "@/lib/data";

const TYPE_HELP: Record<DocType, string> = {
  guide: "Explain how to do something, step by step.",
  trouble: "Problem → likely causes → fix → what worked.",
  sop: "A repeatable checklist you tick every time.",
  note: "Anything quick. No format needed.",
};

/** True when the text is empty or still exactly one of the templates (so switching type can replace it freely). */
const isTemplate = (body: string) =>
  !body.trim() || Object.values(DOC_TYPES).some((t) => t.template && body.trim() === t.template.trim());

type Status = "new" | "saving" | "saved" | "error";
const SAVE_DELAY = 900;

export function DocEditor({ id: initialId, initial }: { id: string | null; initial: DocInput }) {
  const router = useRouter();
  const [doc, setDoc] = useState(initial);
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [status, setStatus] = useState<Status>(initialId ? "saved" : "new");
  const [error, setError] = useState("");
  const [askTemplate, setAskTemplate] = useState<DocType | null>(null);
  const [id, setId] = useState(initialId);

  // Auto-save bookkeeping: only one save runs at a time; edits made meanwhile are saved right after.
  const idRef = useRef(initialId);
  const latest = useRef(initial);
  const dirty = useRef(false);
  const running = useRef<Promise<void> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bodyBox = useRef<HTMLTextAreaElement>(null);
  const titleBox = useRef<HTMLInputElement>(null);

  async function runSave(): Promise<void> {
    if (running.current) return running.current;
    running.current = (async () => {
      while (dirty.current) {
        dirty.current = false;
        setStatus("saving");
        const res = await saveDoc(idRef.current, latest.current).catch(() => null);
        if (!res || !res.ok) {
          dirty.current = true;
          setStatus("error");
          setError(res?.error ?? "Could not save. Retrying…");
          // Try again shortly (for example after a lost connection).
          timer.current = setTimeout(() => void runSave(), 5000);
          return;
        }
        if (!idRef.current) {
          idRef.current = res.id;
          setId(res.id);
          // The new doc now has an address; keep editing without reloading.
          window.history.replaceState(null, "", `/docs/${res.id}/edit`);
        }
        setError("");
        setStatus("saved");
      }
    })().finally(() => {
      running.current = null;
    });
    return running.current;
  }

  function change(next: Partial<DocInput>) {
    const merged = { ...latest.current, ...next };
    latest.current = merged;
    setDoc(merged);
    dirty.current = true;
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void runSave(), SAVE_DELAY);
  }

  async function flush() {
    if (timer.current) clearTimeout(timer.current);
    if (dirty.current || running.current) await runSave();
  }

  // Warn before closing the tab while something isn't saved yet.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current || running.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  useEffect(() => {
    if (!initial.title) titleBox.current?.focus();
  }, [initial.title]);

  function pickType(type: DocType) {
    if (isTemplate(latest.current.body)) {
      change({ type, body: DOC_TYPES[type].template });
      setAskTemplate(null);
      return;
    }
    change({ type });
    setAskTemplate(DOC_TYPES[type].template ? type : null);
  }

  function applyTemplate(type: DocType) {
    change({ body: DOC_TYPES[type].template });
    setAskTemplate(null);
    bodyBox.current?.focus();
  }

  async function done() {
    await flush();
    if (dirty.current) return; // still failing: stay so nothing is lost
    router.push(idRef.current ? `/docs/${idRef.current}` : "/docs");
    router.refresh();
  }

  const pill =
    status === "new"
      ? { cls: "", text: "Not saved yet · starts when you type" }
      : status === "saving"
        ? { cls: "saving", text: "Saving…" }
        : status === "error"
          ? { cls: "off", text: error }
          : { cls: "", text: "Saved · online" };

  return (
    <div className="narrow">
      <div className="edtop">
        <button type="button" className="btn" onClick={done}>
          <Icon name="back" />
          Done
        </button>
        <span className={`pill ${pill.cls}`} role="status">
          <span className="dot" />
          <span>{pill.text}</span>
        </span>
        <span className="faint small">Saves automatically while you type</span>
        {id && <DeleteDocButton id={id} className="push" />}
      </div>

      <input
        ref={titleBox}
        className="edtitle"
        placeholder="Untitled"
        maxLength={200}
        value={doc.title}
        onChange={(e) => change({ title: e.target.value })}
      />

      <div className="edmeta">
        <label>
          Type
          <select value={doc.type} onChange={(e) => pickType(e.target.value as DocType)}>
            {(Object.keys(DOC_TYPES) as DocType[]).map((k) => (
              <option key={k} value={k}>
                {DOC_TYPES[k].name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select value={doc.cat} onChange={(e) => change({ cat: e.target.value })}>
            <option value="">None</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tags (comma separated)
          <input
            value={tagsText}
            placeholder="e.g. printer, vpn"
            onChange={(e) => {
              setTagsText(e.target.value);
              const tags = [...new Set(e.target.value.split(",").map((s) => s.trim().slice(0, 40)).filter(Boolean))].slice(0, 20);
              change({ tags });
            }}
          />
        </label>
      </div>

      {askTemplate && (
        <div className="tplbar">
          <span>
            Switch the writing to the <b>{DOC_TYPES[askTemplate].name}</b> layout? Your current text will be replaced.
          </span>
          <button type="button" className="btn primary" onClick={() => applyTemplate(askTemplate)}>
            Use template
          </button>
          <button type="button" className="btn" onClick={() => setAskTemplate(null)}>
            Keep my text
          </button>
        </div>
      )}

      <div className="edsplit">
        <div>
          <div className="panehead">
            Write <span className="tplhelp">{TYPE_HELP[doc.type as DocType]}</span>
          </div>
          <textarea
            ref={bodyBox}
            spellCheck
            placeholder="Start writing…"
            maxLength={200000}
            value={doc.body}
            onChange={(e) => change({ body: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                const t = e.currentTarget;
                t.setRangeText("  ", t.selectionStart, t.selectionEnd, "end");
                change({ body: t.value });
              }
            }}
          />
          <div className="hint">
            Tips: <code>## Heading</code> · <code>- list</code> · <code>1. step</code> · <code>- [ ] checklist</code> ·{" "}
            <code>**bold**</code> · <code>`code`</code> · <code>[link](https://…)</code>
          </div>
        </div>
        <div>
          <div className="panehead">Preview</div>
          <div className="card md preview">
            <Markdown src={doc.body} />
          </div>
        </div>
      </div>
    </div>
  );
}
