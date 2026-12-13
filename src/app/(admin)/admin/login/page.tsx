import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { SITE_NAME_BN, SITE_NAME_EN } from "@/lib/constants";
import { Seal } from "@/components/site/seal";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  const { next } = await searchParams;
  const safeNext = typeof next === "string" && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#20241b] p-10 text-[#f1eadb] lg:flex lg:p-14">
        <div className="relative z-10">
          <p className="font-ui text-[0.6rem] uppercase tracking-[0.24em] text-[#a9b395]">The literary archive</p>
          <div className="mt-10 flex items-start gap-4">
            <Seal className="h-11 w-11 shrink-0 text-[#c07a7b]" />
            <div>
              <p className="font-heading text-[1.65rem] leading-tight text-[#f4eee1]">{SITE_NAME_BN}</p>
              <p className="mt-1.5 font-ui text-[0.66rem] uppercase tracking-[0.16em] text-[#a9b395]">
                {SITE_NAME_EN}
              </p>
            </div>
          </div>
          <blockquote className="mt-14 max-w-md border-l border-[#f1eadb]/25 pl-6">
            <p className="font-heading text-[1.35rem] leading-[1.6] text-[#e8e1d1]">
              “An archive is built slowly, and guarded carefully.”
            </p>
            <footer className="mt-4 font-ui text-[0.6rem] uppercase tracking-[0.16em] text-[#a9b395]">
              Editorial principle · 01
            </footer>
          </blockquote>
        </div>

        <div className="relative z-10 flex items-end justify-between gap-6 border-t border-[#f1eadb]/15 pt-6">
          <p className="max-w-xs font-ui text-[0.66rem] leading-relaxed text-[#cfc7b7]/70">
            Administration is restricted to authorised editors. Sessions expire after seven days.
          </p>
          <span className="font-heading text-[3.2rem] leading-none text-[#f1eadb]/10">01</span>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 select-none font-heading text-[22rem] leading-none text-[#f1eadb]/[0.035]"
        >
          আ
        </span>
      </section>

      <section className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Seal className="h-9 w-9 text-[#6e2b2f]" />
            <div>
              <p className="font-heading text-[1.05rem] leading-tight text-[#1b1a16]">{SITE_NAME_BN}</p>
              <p className="font-ui text-[0.55rem] uppercase tracking-[0.16em] text-[#8a8170]">Archive administration</p>
            </div>
          </div>

          <p className="font-ui text-[0.6rem] uppercase tracking-[0.22em] text-[#8a8170]">Restricted access</p>
          <h1 className="mt-3 font-heading text-[2.2rem] leading-tight text-[#1b1a16]">Sign in</h1>
          <p className="mt-3 text-[0.86rem] leading-[1.75] text-[#6d6658]">
            Use the editor account created during setup. All changes are written directly to the archive database.
          </p>

          <div className="mt-8">
            <LoginForm next={safeNext} />
          </div>

          <p className="mt-8 border-t border-[#e3d9c8] pt-5 font-ui text-[0.64rem] leading-relaxed text-[#8a8170]">
            If you have lost access, ask an administrator to reset your password from the users panel. Never share
            credentials in email or chat.
          </p>
        </div>
      </section>
    </main>
  );
}
