"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { Seal } from "@/components/site/seal";

export function NotFoundContent() {
  const pathname = usePathname() || "/bn";
  const locale: Locale = pathname.startsWith("/en") ? "en" : "bn";
  const dict = getDictionary(locale);

  return (
    <section className="container-page flex min-h-[62vh] flex-col items-start justify-center py-20">
      <p className="eyebrow">
        404 <span className="mx-2 text-line">/</span> {locale === "bn" ? "পথ খুঁজে পাওয়া যায়নি" : "Off the path"}
      </p>
      <div className="mt-6 flex items-start gap-5">
        <Seal className="mt-1 h-12 w-12 shrink-0 text-burgundy/60" />
        <h1 className="max-w-2xl font-heading text-display-md font-normal leading-tight text-ink">
          {dict.notFound.title}
        </h1>
      </div>
      <p className="mt-5 max-w-xl text-[1rem] leading-[1.9] text-ink-soft">{dict.notFound.text}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href={`/${locale}`} className="btn">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          {dict.notFound.home}
        </Link>
        <Link href={`/${locale}/writings`} className="btn btn-outline">
          <Search className="h-4 w-4" strokeWidth={1.5} />
          {dict.nav.writings}
        </Link>
      </div>
    </section>
  );
}
