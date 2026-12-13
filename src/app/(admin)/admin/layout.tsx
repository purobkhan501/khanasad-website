import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Archive administration",
    template: "%s · Archive administration",
  },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${fontVariables} lang-bn`}>
      <body className="admin-shell">{children}</body>
    </html>
  );
}
