"use client";

import { useState } from "react";
import { SearchPalette } from "@/components/search";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";

/** The frame around every page: sidebar on the left, top bar and page content on the right. */
export function AppShell({
  children,
  account,
  counts,
}: {
  children: React.ReactNode;
  account: React.ReactNode;
  counts: Record<string, React.ReactNode>;
}) {
  // On phones the sidebar slides in, and closes again when you pick a link in it.
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`app${menuOpen ? " open" : ""}`}>
      <Sidebar
        account={account}
        counts={counts}
        onNavigate={() => setMenuOpen(false)}
      />
      <main>
        <TopBar onMenu={() => setMenuOpen((o) => !o)} />
        <div className="view">{children}</div>
      </main>
      <SearchPalette />
    </div>
  );
}
