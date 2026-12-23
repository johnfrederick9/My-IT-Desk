"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { DocEditor } from "@/components/doc-editor";
import { DOC_TYPES, type DocType } from "@/lib/data";

/**
 * A fresh editor for a new doc. After the first save the address changes to /docs/<id>/edit
 * without reloading; opening "New …" again afterwards must start a brand-new doc, so the
 * editor is given a new key whenever the address comes back to /new/….
 */
export function NewDoc({ type }: { type: DocType }) {
  const pathname = usePathname();
  const [seen, setSeen] = useState(pathname);
  const [round, setRound] = useState(0);
  if (pathname !== seen) {
    setSeen(pathname);
    if (pathname.startsWith("/new/")) setRound((r) => r + 1);
  }
  return (
    <DocEditor
      key={`${type}-${round}`}
      id={null}
      initial={{ type, cat: "", title: "", tags: [], body: DOC_TYPES[type].template }}
    />
  );
}
