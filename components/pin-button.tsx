"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { markViewed, setPinned, type Kind } from "@/lib/mark-actions";

/** ☆ / ★ button that pins a doc or command to Favorites. */
export function PinButton({ kind, id, pinned, className = "" }: { kind: Kind; id: string; pinned: boolean; className?: string }) {
  const router = useRouter();
  const [on, setOn] = useState(pinned);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    const next = !on;
    setOn(next); // show it right away; put it back if saving fails
    setBusy(true);
    const { ok } = await setPinned(kind, id, next);
    setBusy(false);
    if (!ok) setOn(!next);
    else router.refresh();
  };

  return (
    <button
      type="button"
      className={`star ${on ? "on" : ""} ${className}`}
      onClick={toggle}
      disabled={busy}
      title={on ? "Unpin from Favorites" : "Pin to Favorites"}
      aria-label={on ? "Unpin from Favorites" : "Pin to Favorites"}
      aria-pressed={on}
    >
      {on ? "★" : "☆"}
    </button>
  );
}

/** Notes that this doc was opened, for the Recent page. Renders nothing. */
export function MarkViewed({ kind, id }: { kind: Kind; id: string }) {
  useEffect(() => {
    void markViewed(kind, id);
  }, [kind, id]);
  return null;
}
