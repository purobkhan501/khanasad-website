import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageSquare, RotateCcw, ShieldAlert, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminComments } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice, StatusBadge } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { moderateComment, deleteComment } from "@/actions/admin-moderation";

export const metadata: Metadata = { title: "Comments" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function AdminCommentsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const status = one(query.status);
  const comments = await getAdminComments(status || undefined);
  const returnTo = `/admin/comments${status ? `?status=${status}` : ""}`;

  const tabs = [
    { value: "", label: "All" },
    { value: "PENDING", label: "Pending" },
    { value: "APPROVED", label: "Approved" },
    { value: "SPAM", label: "Spam" },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Comments"
        description="Comments are never published automatically. Approve thoughtful responses; mark abuse as spam rather than deleting it, so the record remains auditable."
      />

      {query.updated ? <AdminNotice status="success">The comment status was updated.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The comment was deleted permanently.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <Link
            key={tab.value || "all"}
            href={tab.value ? `/admin/comments?status=${tab.value}` : "/admin/comments"}
            className={
              status === tab.value
                ? "admin-btn admin-btn-sm"
                : "admin-btn admin-btn-secondary admin-btn-sm"
            }
          >
            {tab.label}
          </Link>
        ))}
        <span className="ml-auto self-center font-ui text-[0.64rem] text-[#8a8170]">
          {comments.length} comment{comments.length === 1 ? "" : "s"}
        </span>
      </div>

      {comments.length ? (
        <div className="space-y-3">
          {comments.map((comment) => (
            <article key={comment.id} className="admin-card">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e7dece] px-4 py-3 sm:px-5">
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="font-ui text-[0.8rem] font-medium text-[#1b1a16]">{comment.name}</p>
                  <a
                    href={`mailto:${comment.email}`}
                    className="font-ui text-[0.66rem] text-[#8a8170] hover:text-[#6e2b2f]"
                  >
                    {comment.email}
                  </a>
                  <span className="font-ui text-[0.62rem] text-[#a39a89]">
                    {formatShortDate(comment.createdAt, "en")}
                  </span>
                </div>
                <StatusBadge status={comment.status} />
              </div>

              <div className="px-4 py-4 sm:px-5">
                <p className="whitespace-pre-line text-[0.88rem] leading-[1.8] text-[#3f3b32]">{comment.body}</p>
                <p className="mt-3 font-ui text-[0.64rem] text-[#a39a89]">
                  On{" "}
                  <Link href={`/bn/writings/${comment.articleSlug}`} target="_blank" className="admin-link">
                    {comment.articleTitle || comment.articleSlug}
                  </Link>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[#e7dece] bg-[#fbf8f1] px-4 py-3 sm:px-5">
                {comment.status !== "APPROVED" ? (
                  <form action={moderateComment}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="status" value="APPROVED" />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button type="submit" className="admin-btn admin-btn-sm">
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  </form>
                ) : (
                  <form action={moderateComment}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="status" value="PENDING" />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                      <RotateCcw className="h-3.5 w-3.5" /> Unapprove
                    </button>
                  </form>
                )}

                {comment.status !== "SPAM" ? (
                  <form action={moderateComment}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="status" value="SPAM" />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                      <ShieldAlert className="h-3.5 w-3.5" /> Mark spam
                    </button>
                  </form>
                ) : (
                  <form action={moderateComment}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="status" value="PENDING" />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                      <RotateCcw className="h-3.5 w-3.5" /> Restore to pending
                    </button>
                  </form>
                )}

                <DeleteForm
                  action={deleteComment}
                  id={comment.id}
                  label="Delete comment"
                  fields={{ returnTo }}
                  className="ml-auto"
                  confirmText={`Delete the comment by ${comment.name} permanently?`}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </DeleteForm>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#cfc2ad] bg-[#fbf8f1] px-6 py-14 text-center">
          <MessageSquare className="mx-auto h-6 w-6 text-[#a39a89]" strokeWidth={1.4} />
          <p className="mt-4 font-heading text-[1.3rem] text-[#1b1a16]">
            {status === "PENDING" ? "The moderation queue is clear" : "No comments in this view"}
          </p>
          <p className="mx-auto mt-2 max-w-md font-ui text-[0.78rem] leading-relaxed text-[#8a8170]">
            New comments arrive here first. Nothing appears on the public article until it is approved.
          </p>
        </div>
      )}
    </>
  );
}
