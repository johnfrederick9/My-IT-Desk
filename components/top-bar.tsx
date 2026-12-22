"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";

type Theme = "dark" | "light";

// The theme lives on <html data-theme>; layout.tsx sets it before the first paint.
const readTheme = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";

function watchTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("mid_theme", theme);
  } catch {
    // Storage blocked: the theme still changes for this visit.
  }
}

export function TopBar({ onMenu }: { onMenu: () => void }) {
  const theme = useSyncExternalStore(watchTheme, readTheme, () => "dark" as Theme);

  return (
    <div className="top">
      <button type="button" className="iconbtn menubtn" onClick={onMenu} title="Menu" aria-label="Menu">
        <Icon name="menu" />
      </button>

      {/* Search across docs, commands and tools arrives in phase 5. */}
      <button type="button" className="search" title="Search comes in phase 5">
        <Icon name="search" />
        <span>Search docs, commands, tools…</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className="topright">
        <button
          type="button"
          className="iconbtn"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          title="Light / dark"
          aria-label="Switch light or dark mode"
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
      </div>
    </div>
  );
}
