"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@/components/icon";
import { CatHead } from "@/components/cards";
import { PinButton } from "@/components/pin-button";
import { addSampleCommands, deleteCommand, saveCommand } from "@/lib/command-actions";
import { markViewed } from "@/lib/mark-actions";
import { CATEGORIES, COMMANDS, SHELLS, category, type Command, type Shell } from "@/lib/data";

type Tab = Shell | "all";

/** Command Library page body: add form, shell tabs, a filter, and commands grouped by category. */
export function CommandLibrary({
  commands,
  initialShell,
}: {
  commands: Command[];
  initialShell: Tab;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [list, setList] = useState(commands);
  const [shell, setShell] = useState<Tab>(initialShell);
  const [q, setQ] = useState("");
  // null = form closed, "new" = adding, otherwise the command being edited.
  const [form, setForm] = useState<Command | "new" | null>(null);

  // "+ New → Command" in the sidebar opens /commands?add=1: open the form, then tidy the address
  // so the next click on it opens the form again.
  const adding = params.get("add") === "1";
  const [sawAdding, setSawAdding] = useState(false);
  if (adding !== sawAdding) {
    setSawAdding(adding);
    if (adding) setForm("new");
  }
  useEffect(() => {
    if (adding) window.history.replaceState(null, "", shell === "all" ? "/commands" : `/commands?shell=${shell}`);
  }, [adding, shell]);

  // Coming from a category page (/commands#c-<id>): scroll to that command once it is on screen.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, []);

  const pick = (t: Tab) => {
    setShell(t);
    window.history.replaceState(null, "", t === "all" ? "/commands" : `/commands?shell=${t}`);
  };

  const saved = (c: Command) => {
    setList((l) => (l.some((x) => x.id === c.id) ? l.map((x) => (x.id === c.id ? c : x)) : [c, ...l]));
    setForm(null);
    router.refresh(); // updates the sidebar and dashboard counts
  };

  const removed = (id: string) => {
    setList((l) => l.filter((x) => x.id !== id));
    if (form !== null && form !== "new" && form.id === id) setForm(null);
    router.refresh();
  };

  const query = q.trim().toLowerCase();
  const shown = list
    .filter((c) => shell === "all" || c.shell === shell)
    .filter(
      (c) =>
        !query ||
        `${c.title} ${c.code} ${SHELLS[c.shell].name} ${category(c.cat)?.name ?? ""}`.toLowerCase().includes(query),
    );
  const groups = [
    ...CATEGORIES.map((cat) => ({ cat, cmds: shown.filter((c) => c.cat === cat.id) })),
    { cat: null, cmds: shown.filter((c) => !c.cat) },
  ].filter((g) => g.cmds.length);

  return (
    <>
      <div className="pagehead row between">
        <div>
          <h1>Command Library</h1>
          <p className="lead flush">
            Command Prompt, PowerShell and Linux. <span className="badge safe">only checks</span> is safe to run.{" "}
            <span className="badge risky">changes something</span> needs a second look.
          </p>
        </div>
        <button type="button" className="btn primary" onClick={() => setForm("new")}>
          <Icon name="plus" />
          Add command
        </button>
      </div>

      {form !== null && (
        <CommandForm
          key={form === "new" ? "new" : form.id}
          initial={form === "new" ? null : form}
          onSaved={saved}
          onCancel={() => setForm(null)}
        />
      )}

      {list.length === 0 ? (
        <EmptyLibrary />
      ) : (
        <>
          <div className="tabs">
            <button type="button" className={shell === "all" ? "on" : ""} onClick={() => pick("all")}>
              All · {list.length}
            </button>
            {(Object.keys(SHELLS) as Shell[]).map((k) => (
              <button key={k} type="button" className={shell === k ? "on" : ""} onClick={() => pick(k)}>
                {SHELLS[k].name} · {list.filter((c) => c.shell === k).length}
              </button>
            ))}
          </div>

          <div className="row filter">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter commands…"
              aria-label="Filter commands"
            />
          </div>

          {groups.length ? (
            groups.map((g) => (
              <div key={g.cat?.id ?? "other"} className="section">
                <div className="shead">
                  <CatHead cat={g.cat} count={g.cmds.length} />
                </div>
                <div className="cmdgrid">
                  {g.cmds.map((c) => (
                    <CommandBox key={c.id} cmd={c} onEdit={() => setForm(c)} onDeleted={removed} />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="empty">No commands match.</p>
          )}
        </>
      )}
    </>
  );
}

function EmptyLibrary() {
  return (
    <div className="narrow">
      <p className="lead">
        No commands yet. Add your own with <b>Add command</b>, or copy in the {COMMANDS.length} sample commands from
        the mockup to try things out.
      </p>
      <form action={addSampleCommands}>
        <button type="submit" className="btn primary">
          Add the {COMMANDS.length} sample commands
        </button>
        <p className="hint">You can edit or delete them afterwards like any other command.</p>
      </form>
    </div>
  );
}

/** One command in a dark terminal box, with Copy, Edit and Delete. */
function CommandBox({
  cmd,
  onEdit,
  onDeleted,
}: {
  cmd: Command;
  onEdit: () => void;
  onDeleted: (id: string) => void;
}) {
  const sh = SHELLS[cmd.shell];
  const cat = category(cmd.cat);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd.code);
      setCopied("ok");
      void markViewed("command", cmd.id); // shows up on the Recent page
    } catch {
      setCopied("fail");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 1600);
  };

  const del = async () => {
    if (!armed) return setArmed(true);
    setBusy(true);
    const { ok } = await deleteCommand(cmd.id);
    if (ok) onDeleted(cmd.id);
    else {
      setBusy(false);
      setArmed(false);
    }
  };

  // Lines that start with a space continue the line above, so they get blank space instead of a prompt.
  const pad = " ".repeat(sh.prompt.length);

  return (
    <div className="term" id={`c-${cmd.id}`}>
      <div className="bar">
        <b>{cmd.title}</b>
        <span className="acts">
          <PinButton kind="command" id={cmd.id} pinned={!!cmd.pinned} />
          <button type="button" className="iconbtn" title="Edit" aria-label={`Edit ${cmd.title}`} onClick={onEdit}>
            <Icon name="edit" />
          </button>
          <button
            type="button"
            className={`iconbtn ${armed ? "armed" : ""}`}
            title={armed ? "Click again to delete" : "Delete"}
            aria-label={armed ? `Click again to delete ${cmd.title}` : `Delete ${cmd.title}`}
            disabled={busy}
            onBlur={() => setArmed(false)}
            onClick={del}
          >
            <Icon name="trash" />
          </button>
        </span>
      </div>
      <div className="tags">
        <span className={`badge ${cmd.risk === "read" ? "safe" : "risky"}`}>
          {cmd.risk === "read" ? "only checks" : "changes something"}
        </span>
        <span className="badge shell">{sh.name}</span>
        {cat && (
          <span className="catlbl">
            <span className="dot" style={{ background: cat.color }} />
            {cat.short}
          </span>
        )}
        {armed && <span className="armedtxt">Click the bin again to delete</span>}
      </div>
      <pre>
        {cmd.code.split("\n").map((line, i) => (
          <span key={i}>
            {i > 0 && "\n"}
            <span className="ps">{/^\s/.test(line) ? pad : sh.prompt}</span>
            {line}
          </span>
        ))}
      </pre>
      <div className="tfoot">
        <button type="button" className="btn" onClick={copy}>
          <Icon name={copied === "ok" ? "check" : "copy"} />
          {copied === "ok" ? "Copied" : copied === "fail" ? "Copy blocked: select the text" : "Copy"}
        </button>
      </div>
    </div>
  );
}

/** Add / edit form, shown above the list. */
function CommandForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial: Command | null;
  onSaved: (c: Command) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [shell, setShell] = useState<Shell>(initial?.shell ?? "ps");
  const [cat, setCat] = useState<string>(initial?.cat ?? "");
  const [risk, setRisk] = useState<"read" | "change">(initial?.risk ?? "read");
  const [code, setCode] = useState(initial?.code ?? "");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    box.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    box.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return setError("Add a name and the command.");
    setError("");
    start(async () => {
      const res = await saveCommand(initial?.id ?? null, { title, shell, cat, risk, code });
      if (res.ok) onSaved(res.command);
      else setError(res.error);
    });
  };

  return (
    <form ref={box} className="card cmdform" onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <h2>{initial ? "Edit command" : "Add a command"}</h2>
      <div className="cfgrid">
        <label>
          Name
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="e.g. Restart the print spooler"
          />
        </label>
        <label>
          Shell
          <select value={shell} onChange={(e) => setShell(e.target.value as Shell)}>
            {(Object.keys(SHELLS) as Shell[]).map((k) => (
              <option key={k} value={k}>
                {SHELLS[k].name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">None</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          What it does
          <select value={risk} onChange={(e) => setRisk(e.target.value as "read" | "change")}>
            <option value="read">Only checks</option>
            <option value="change">Changes something</option>
          </select>
        </label>
      </div>
      <label className="cflabel">
        Command
        <textarea
          rows={4}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={20000}
          spellCheck={false}
          placeholder="Paste the command here"
        />
      </label>
      <div className="row tight">
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Saving…" : initial ? "Save changes" : "Save command"}
        </button>
        <button type="button" className="btn" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
        {error && <span className="formerror">{error}</span>}
      </div>
    </form>
  );
}
