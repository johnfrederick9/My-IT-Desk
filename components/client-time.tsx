"use client";

import { useSyncExternalStore } from "react";

function everyMinute(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

function greetingNow() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** "Good morning / afternoon / evening", using the visitor's own clock. */
export function Greeting() {
  const text = useSyncExternalStore(everyMinute, greetingNow, () => "Welcome back");
  return <>{text} 👋</>;
}

function ago(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  const d = Math.round(s / 86400);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

/** "12 min ago" style time. The server sends a plain date; the browser swaps in the relative time. */
export function TimeAgo({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    everyMinute,
    () => ago(iso),
    () => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
  );
  return <>{text}</>;
}
