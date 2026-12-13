import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-[#d8ccb9] pb-6">
      <div>
        {eyebrow ? (
          <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-[#8a8170]">{eyebrow}</p>
        ) : null}
        <h1 className="admin-section-title mt-2">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[0.84rem] leading-relaxed text-[#6d6658]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function AdminNotice({
  status,
  children,
  className,
}: {
  status: "success" | "error" | "info";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={status === "error" ? "alert" : "status"}
      className={cn(
        "mb-6 border-l-2 px-4 py-3 text-[0.8rem] leading-relaxed",
        status === "success" && "border-[#55604a] bg-[#edf0e6] text-[#44503a]",
        status === "error" && "border-[#6e2b2f] bg-[#f5e8e8] text-[#6e2b2f]",
        status === "info" && "border-[#8a8170] bg-[#f7f2e7] text-[#5c5548]",
        className,
      )}
    >
      {children}
    </div>
  );
}

const badgeMap: Record<string, string> = {
  DRAFT: "admin-badge-amber",
  PUBLISHED: "admin-badge-green",
  SCHEDULED: "admin-badge-blue",
  NEW: "admin-badge-blue",
  READ: "",
  ARCHIVED: "",
  PENDING: "admin-badge-amber",
  APPROVED: "admin-badge-green",
  SPAM: "admin-badge-red",
  ACTIVE: "admin-badge-green",
  UNSUBSCRIBED: "",
  ADMIN: "admin-badge-red",
  EDITOR: "admin-badge-blue",
  YES: "admin-badge-green",
  NO: "",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn("admin-badge", badgeMap[status] ?? "")}>{label ?? status.replace(/_/g, " ")}</span>
  );
}

export function AdminEmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-[#cfc2ad] bg-[#fbf8f1] px-6 py-12 text-center">
      <p className="font-heading text-[1.35rem] text-[#1b1a16]">{title}</p>
      {text ? <p className="mx-auto mt-2 max-w-lg text-[0.84rem] leading-relaxed text-[#6d6658]">{text}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function AdminPagination({
  current,
  pages,
  hrefFor,
  className,
}: {
  current: number;
  pages: number;
  hrefFor: (page: number) => string;
  className?: string;
}) {
  if (pages <= 1) return null;
  return (
    <nav
      aria-label="Pagination"
      className={cn("mt-6 flex items-center justify-between gap-3 border-t border-[#d8ccb9] pt-4", className)}
    >
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} rel="prev" className="admin-btn admin-btn-secondary admin-btn-sm">
          <ChevronLeft className="h-3.5 w-3.5" /> Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="font-ui text-[0.68rem] text-[#8a8170]">
        Page {current} of {pages}
      </p>
      {current < pages ? (
        <Link href={hrefFor(current + 1)} rel="next" className="admin-btn admin-btn-secondary admin-btn-sm">
          Next <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
