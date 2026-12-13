import Link from "next/link";
import { Seal } from "@/components/site/seal";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  text,
  action,
  className,
}: {
  title: string;
  text?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-start border border-line bg-paper-2/40 px-6 py-12 sm:px-10", className)}>
      <Seal className="h-10 w-10 text-burgundy/70" />
      <h2 className="mt-6 max-w-xl font-heading text-[1.6rem] leading-tight text-ink sm:text-[1.9rem]">{title}</h2>
      {text ? <p className="mt-3 max-w-2xl text-[0.96rem] leading-[1.85] text-ink-soft">{text}</p> : null}
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
    >
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}
