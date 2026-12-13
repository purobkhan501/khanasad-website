import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { cn, toBnDigits } from "@/lib/utils";

export function Pagination({
  current,
  pages,
  hrefFor,
  locale,
  prevLabel,
  nextLabel,
  pageLabel,
  className,
}: {
  current: number;
  pages: number;
  hrefFor: (page: number) => string;
  locale: Locale;
  prevLabel: string;
  nextLabel: string;
  pageLabel: string;
  className?: string;
}) {
  if (pages <= 1) return null;

  const values = Array.from(
    new Set([1, pages, current - 1, current, current + 1].filter((page) => page >= 1 && page <= pages)),
  ).sort((a, b) => a - b);

  const items: (number | "gap")[] = [];
  values.forEach((value, index) => {
    if (index > 0 && value - values[index - 1] > 1) items.push("gap");
    items.push(value);
  });

  const digit = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));

  return (
    <nav aria-label={pageLabel} className={cn("flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6", className)}>
      {current > 1 ? (
        <Link
          href={hrefFor(current - 1)}
          rel="prev"
          className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          {prevLabel}
        </Link>
      ) : (
        <span className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-muted/40">
          <ChevronLeft className="h-3.5 w-3.5" />
          {prevLabel}
        </span>
      )}

      <div className="flex items-center gap-1">
        {items.map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} className="px-1.5 font-ui text-[0.7rem] text-muted" aria-hidden="true">
              …
            </span>
          ) : (
            <Link
              key={item}
              href={hrefFor(item)}
              aria-current={item === current ? "page" : undefined}
              aria-label={`${pageLabel} ${digit(item)}`}
              className={cn(
                "inline-flex h-9 min-w-9 items-center justify-center border px-2 font-ui text-[0.72rem] transition-colors",
                item === current
                  ? "border-ink bg-ink text-paper"
                  : "border-line text-ink-soft hover:border-ink hover:text-ink",
              )}
            >
              {digit(item)}
            </Link>
          ),
        )}
      </div>

      {current < pages ? (
        <Link
          href={hrefFor(current + 1)}
          rel="next"
          className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-ink"
        >
          {nextLabel}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-muted/40">
          {nextLabel}
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      )}
    </nav>
  );
}
