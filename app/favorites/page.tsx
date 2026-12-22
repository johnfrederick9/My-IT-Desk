import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Favorites" };

export default function Page() {
  return (
    <ComingSoon title="Favorites" phase="phase 5">
      Everything you pin with ☆, grouped by category.
    </ComingSoon>
  );
}
