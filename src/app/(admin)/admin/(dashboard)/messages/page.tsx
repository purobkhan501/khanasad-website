import type { Metadata } from "next";
import Link from "next/link";
import { Archive, Mail, MailOpen, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminMessages } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice, StatusBadge } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { setMessageStatus, deleteMessage } from "@/actions/admin-moderation";

export const metadata: Metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function AdminMessagesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const status = one(query.status);
  const messages = await getAdminMessages(status || undefined);
  const returnTo = `/admin/messages${status ? `?status=${status}` : ""}`;

  const tabs = [
    { value: "", label: "All" },
    { value: "NEW", label: "New" },
    { value: "READ", label: "Read" },
    { value: "ARCHIVED", label: "Archived" },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Messages"
        description="Messages sent through the public contact form. They are stored in the archive; replying happens through your own email client."
      />

      {query.updated ? <AdminNotice status="success">The message status was updated.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The message was deleted permanently.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <Link
            key={tab.value || "all"}
            href={tab.value ? `/admin/messages?status=${tab.value}` : "/admin/messages"}
            className={status === tab.value ? "admin-btn admin-btn-sm" : "admin-btn admin-btn-secondary admin-btn-sm"}
          >
            {tab.label}
          </Link>
        ))}
        <span className="ml-auto self-center font-ui text-[0.64rem] text-[#8a8170]">
          {messages.length} message{messages.length === 1 ? "" : "s"}
        </span>
      </div>

      {messages.length ? (
        <div className="space-y-3">
          {messages.map((message) => (
            <article key={message.id} className="admin-card">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-start justify-between gap-3 px-4 py-4 hover:bg-[#f7f2e7] sm:px-5">
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e3d9c8] bg-[#f7f2e7]">
                      {message.status === "NEW" ? (
                        <Mail className="h-3.5 w-3.5 text-[#6e2b2f]" strokeWidth={1.5} />
                      ) : (
                        <MailOpen className="h-3.5 w-3.5 text-[#a39a89]" strokeWidth={1.5} />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-ui text-[0.84rem] font-medium text-[#1b1a16]">
                        {message.subject || "No subject"}
                      </span>
                      <span className="mt-0.5 block font-ui text-[0.66rem] text-[#8a8170]">
                        {message.name} · {message.email}
                      </span>
                      <span className="mt-1 block font-ui text-[0.62rem] text-[#a39a89]">
                        {formatShortDate(message.createdAt, "en")}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge status={message.status} />
                    <span className="font-ui text-[0.6rem] uppercase tracking-[0.1em] text-[#8a8170]">Open</span>
                  </span>
                </summary>

                <div className="border-t border-[#e7dece] px-4 py-4 sm:px-5">
                  <p className="whitespace-pre-line text-[0.9rem] leading-[1.85] text-[#3f3b32]">{message.message}</p>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#e7dece] pt-4">
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || "Your message"}`)}`}
                      className="admin-btn admin-btn-sm"
                    >
                      <Mail className="h-3.5 w-3.5" /> Reply by email
                    </a>

                    {message.status === "NEW" ? (
                      <form action={setMessageStatus}>
                        <input type="hidden" name="id" value={message.id} />
                        <input type="hidden" name="status" value="READ" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                          <MailOpen className="h-3.5 w-3.5" /> Mark read
                        </button>
                      </form>
                    ) : null}

                    {message.status !== "ARCHIVED" ? (
                      <form action={setMessageStatus}>
                        <input type="hidden" name="id" value={message.id} />
                        <input type="hidden" name="status" value="ARCHIVED" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                          <Archive className="h-3.5 w-3.5" /> Archive
                        </button>
                      </form>
                    ) : (
                      <form action={setMessageStatus}>
                        <input type="hidden" name="id" value={message.id} />
                        <input type="hidden" name="status" value="READ" />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                          <MailOpen className="h-3.5 w-3.5" /> Restore
                        </button>
                      </form>
                    )}

                    <DeleteForm
                      action={deleteMessage}
                      id={message.id}
                      label="Delete message"
                      fields={{ returnTo }}
                      className="ml-auto"
                      confirmText={`Delete the message from ${message.name} permanently?`}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </DeleteForm>
                  </div>
                </div>
              </details>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-[#cfc2ad] bg-[#fbf8f1] px-6 py-14 text-center">
          <MailOpen className="mx-auto h-6 w-6 text-[#a39a89]" strokeWidth={1.4} />
          <p className="mt-4 font-heading text-[1.3rem] text-[#1b1a16]">No messages in this view</p>
          <p className="mx-auto mt-2 max-w-md font-ui text-[0.78rem] leading-relaxed text-[#8a8170]">
            The public contact form writes directly to this inbox. Spam protection and rate limiting are applied at
            submission.
          </p>
        </div>
      )}
    </>
  );
}
