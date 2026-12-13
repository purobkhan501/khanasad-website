import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function AnnouncementBar({
  locale,
  text,
  show,
}: {
  locale: Locale;
  text: string;
  show: boolean;
}) {
  if (!show || !text) return null;
  return (
    <div className="bg-[#252a20] text-[#efe7d6]">
      <div className="container-page flex min-h-[2.35rem] items-center justify-center gap-3 py-1.5 text-center">
        <p className="font-ui text-[0.64rem] leading-relaxed tracking-[0.04em] sm:text-[0.68rem]">{text}</p>
        <Link
          href={`/${locale}/writings`}
          className="hidden shrink-0 items-center gap-1 border-b border-[#efe7d6]/30 pb-0.5 font-ui text-[0.58rem] uppercase tracking-[0.14em] text-[#efe7d6]/80 transition-colors hover:border-[#efe7d6] hover:text-[#efe7d6] sm:inline-flex"
        >
          {locale === "bn" ? "বিস্তারিত" : "Read more"}
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
