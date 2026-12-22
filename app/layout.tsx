import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MyITDesk · Your Personal IT Workspace",
    template: "%s · MyITDesk",
  },
  description: "Your knowledge. Your tools. Your solutions.",
  // Private workspace: keep it out of search engines.
  robots: { index: false, follow: false },
};

// Sets the saved light/dark theme before the first paint, so the page never flashes.
const themeScript = `(function(){try{var t=localStorage.getItem("mid_theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
