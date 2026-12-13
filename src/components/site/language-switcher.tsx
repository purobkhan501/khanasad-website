"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { swapLocaleInPath } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  locale,
  className,
  compact = false,
}: {
  locale: Locale;
  className?: string;
  compact?: boolean;
}) {
  const pathname = usePathname() || `/${locale}`;
  const other: Locale = locale === "bn" ? "en" : "bn";

  if (compact) {
    return (
      <Link
        href={swapLocaleInPath(pathname, other)}
        hrefLang={other}
        lang={other}
        className={cn("font-ui text-[0.7rem] uppercase tracking-[0.18em] text-ink-soft hover:text-ink", className)}
      >
        {other === "bn" ? "বাংলা" : "EN"}
      </Link>
    );
  }

  return (
    <div className={cn("flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.14em]", className)}>
      <Link
        href={swapLocaleInPath(pathname, "bn")}
        hrefLang="bn"
        lang="bn"
        className={cn(
          "pb-0.5 transition-colors",
          locale === "bn" ? "border-b border-ink text-ink" : "text-muted hover:text-ink",
        )}
      >
        বাংলা
      </Link>
      <span className="text-line">/</span>
      <Link
        href={swapLocaleInPath(pathname, "en")}
        hrefLang="en"
        lang="en"
        className={cn(
          "pb-0.5 transition-colors",
          locale === "en" ? "border-b border-ink text-ink" : "text-muted hover:text-ink",
        )}
      >
        English
      </Link>
    </div>
  );
}
