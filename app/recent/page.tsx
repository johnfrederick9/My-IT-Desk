import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Recent" };

export default function Page() {
  return (
    <ComingSoon title="Recent" phase="phase 5">
      What you opened last, grouped by category.
    </ComingSoon>
  );
}
