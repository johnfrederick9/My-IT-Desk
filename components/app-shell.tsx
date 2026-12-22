"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";

/** The frame around every page: sidebar on the left, top bar and page content on the right. */
export function AppShell({ children, account }: { children: React.ReactNode; account: React.ReactNode }) {
  const pathname = usePathname();
  // On phones the sidebar slides in. It is tied to the page it was opened on,
  // so it closes by itself after moving to another page.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;

  return (
    <div className={`app${menuOpen ? " open" : ""}`}>
      <Sidebar pathname={pathname} account={account} />
      <main>
        <TopBar onMenu={() => setOpenOn(menuOpen ? null : pathname)} />
        <div className="view">{children}</div>
      </main>
    </div>
  );
}
