import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Tools & Utilities" };

export default function Page() {
  return (
    <ComingSoon title="Tools & Utilities" phase="phase 6">
      My IP, Subnet Calculator, DNS Lookup, Port Reference and Speed Test Guide.
    </ComingSoon>
  );
}
