import type { Metadata } from "next";
import Link from "next/link";
import { Download, UserCheck, UserMinus, UsersRound } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminSubscribers } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice, StatusBadge } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { setSubscriberStatus, deleteSubscriber } from "@/actions/admin-moderation";

export const metadata: Metadata = { title: "Subscribers" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function AdminSubscribersPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const status = one(query.status);
  const subscribers = await getAdminSubscribers(status || undefined);

  const tabs = [
    { value: "", label: "All" },
    { value: "ACTIVE", label: "Active" },
    { value: "PENDING", label: "Pending" },
    { value: "UNSUBSCRIBED", label: "Unsubscribed" },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Subscribers"
        description="The newsletter list. Exporting produces a UTF-8 CSV for your mailing tool; addresses are never exposed on the public site."
        actions={
          <a href="/api/admin/subscribers/export" className="admin-btn">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />

      {query.updated ? <AdminNotice status="success">The subscriber was updated.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The subscriber was deleted.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <Link
            key={tab.value || "all"}
            href={tab.value ? `/admin/subscribers?status=${tab.value}` : "/admin/subscribers"}
            className={status === tab.value ? "admin-btn admin-btn-sm" : "admin-btn admin-btn-secondary admin-btn-sm"}
          >
            {tab.label}
          </Link>
        ))}
        <span className="ml-auto self-center font-ui text-[0.64rem] text-[#8a8170]">
          {subscribers.length} address{subscribers.length === 1 ? "" : "es"}
        </span>
      </div>

      {subscribers.length ? (
        <section className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Language</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Left</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td className="font-mono text-[0.76rem] text-[#1b1a16]">{subscriber.email}</td>
                  <td className="uppercase text-[#6d6658]">{subscriber.locale}</td>
                  <td>
                    <StatusBadge status={subscriber.status} />
                  </td>
                  <td className="whitespace-nowrap text-[#8a8170]">{formatShortDate(subscriber.createdAt, "en")}</td>
                  <td className="whitespace-nowrap text-[#8a8170]">
                    {subscriber.unsubscribedAt ? formatShortDate(subscriber.unsubscribedAt, "en") : "—"}
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      {subscriber.status === "UNSUBSCRIBED" ? (
                        <form action={setSubscriberStatus}>
                          <input type="hidden" name="id" value={subscriber.id} />
                          <input type="hidden" name="status" value="ACTIVE" />
                          <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                            <UserCheck className="h-3.5 w-3.5" /> Reactivate
                          </button>
                        </form>
                      ) : (
                        <form action={setSubscriberStatus}>
                          <input type="hidden" name="id" value={subscriber.id} />
                          <input type="hidden" name="status" value="UNSUBSCRIBED" />
                          <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                            <UserMinus className="h-3.5 w-3.5" /> Unsubscribe
                          </button>
                        </form>
                      )}
                      <DeleteForm
                        action={deleteSubscriber}
                        id={subscriber.id}
                        label="Delete subscriber"
                        confirmText={`Delete ${subscriber.email} from the list permanently?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <div className="border border-dashed border-[#cfc2ad] bg-[#fbf8f1] px-6 py-14 text-center">
          <UsersRound className="mx-auto h-6 w-6 text-[#a39a89]" strokeWidth={1.4} />
          <p className="mt-4 font-heading text-[1.3rem] text-[#1b1a16]">No subscribers in this view</p>
          <p className="mx-auto mt-2 max-w-md font-ui text-[0.78rem] leading-relaxed text-[#8a8170]">
            The newsletter form on the public site writes directly to this list. Subscription requires explicit
            consent and is rate limited.
          </p>
        </div>
      )}
    </>
  );
}
