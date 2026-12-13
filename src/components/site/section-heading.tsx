import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  kicker,
  title,
  href,
  linkLabel,
  className,
  dark = false,
}: {
  index?: string;
  kicker?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-5 border-t pt-5", dark ? "border-white/15" : "border-line", className)}>
      <div>
        {index || kicker ? (
          <p className={cn("eyebrow mb-3", dark && "text-white/50")}>
            {index ? <span className="mr-3">{index}</span> : null}
            {kicker}
          </p>
        ) : null}
        <h2
          className={cn(
            "font-heading text-display-sm font-normal",
            dark ? "text-[#f1eadb]" : "text-ink",
          )}
        >
          {title}
        </h2>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className={cn(
            "group inline-flex items-center gap-2 pb-1 font-ui text-[0.7rem] uppercase tracking-[0.16em]",
            dark ? "text-[#d9cfbd] hover:text-white" : "text-ink-soft hover:text-ink",
          )}
        >
          <span className="link-underline">{linkLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
