import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Docs" };

export default function Page() {
  return (
    <ComingSoon title="Docs" phase="phase 3">
      Guides, troubleshooting, SOP / checklists and quick notes, grouped by category, with an editor that saves by itself.
    </ComingSoon>
  );
}
