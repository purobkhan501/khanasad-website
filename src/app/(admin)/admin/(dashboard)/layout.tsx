import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { AdminSidebar } from "@/components/admin/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen lg:flex">
      <AdminSidebar user={user} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#d8ccb9] bg-[#f4efe5]/95 backdrop-blur">
          <div className="flex min-h-[3.6rem] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#55604a]" aria-hidden="true" />
              <p className="font-ui text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-[#6d6658]">
                Editorial workspace
              </p>
              <span className="hidden h-3 w-px bg-[#d8ccb9] sm:block" />
              <p className="hidden font-ui text-[0.68rem] text-[#8a8170] sm:block">{today}</p>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/bn"
                target="_blank"
                className="hidden items-center gap-1.5 font-ui text-[0.66rem] text-[#6d6658] transition-colors hover:text-[#1b1a16] sm:inline-flex"
              >
                Public site <ExternalLink className="h-3 w-3" />
              </Link>
              <span className="font-ui text-[0.68rem] text-[#6d6658]">{user.email}</span>
            </div>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8 lg:px-10 lg:py-10">{children}</main>

        <footer className="border-t border-[#d8ccb9] px-4 py-5 sm:px-8 lg:px-10">
          <p className="font-ui text-[0.6rem] uppercase tracking-[0.14em] text-[#8a8170]">
            Azizur Rahman Khan Asad · Literary archive administration
          </p>
        </footer>
      </div>
    </div>
  );
}
