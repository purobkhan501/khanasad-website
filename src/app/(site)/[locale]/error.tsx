"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { Seal } from "@/components/site/seal";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname() || "/bn";
  const locale: Locale = pathname.startsWith("/en") ? "en" : "bn";
  const dict = getDictionary(locale);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page flex min-h-[62vh] flex-col items-start justify-center py-20">
      <div className="flex items-start gap-5">
        <Seal className="mt-1 h-12 w-12 shrink-0 text-burgundy/60" />
        <div>
          <p className="eyebrow">500</p>
          <h1 className="mt-3 font-heading text-display-md font-normal leading-tight text-ink">
            {dict.errorPage.title}
          </h1>
        </div>
      </div>
      <p className="mt-5 max-w-xl text-[1rem] leading-[1.9] text-ink-soft">{dict.errorPage.text}</p>
      {error.digest ? (
        <p className="mt-3 font-ui text-[0.62rem] tracking-[0.08em] text-muted">Ref: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" onClick={reset} className="btn">
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          {dict.errorPage.retry}
        </button>
        <Link href={`/${locale}`} className="btn btn-outline">
          {dict.notFound.home}
        </Link>
      </div>
    </section>
  );
}
