import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Command Library" };

export default function Page() {
  return (
    <ComingSoon title="Command Library" phase="phase 4">
      Command Prompt, PowerShell and Linux commands with Copy buttons, grouped by category. You will be able to add, edit and delete your own.
    </ComingSoon>
  );
}
