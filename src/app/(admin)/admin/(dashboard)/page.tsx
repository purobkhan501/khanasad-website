import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Images,
  Mail,
  MessageSquare,
  PenLine,
  Plus,
  UsersRound,
} from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import {
  getAdminStats,
  getRecentArticles,
  getRecentMessages,
  getRecentPendingComments,
} from "@/lib/admin/queries";
import { formatShortDate, toBnDigits } from "@/lib/utils";
import { AdminPageHeader, AdminEmptyState, AdminNotice, StatusBadge } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const [stats, articles, messages, comments] = await Promise.all([
    getAdminStats(),
    getRecentArticles(6),
    getRecentMessages(4),
    getRecentPendingComments(4),
  ]);

  const firstName = user.name.split(/\s+/)[0] || user.name;
  const statCards = [
    {
      label: "Published",
      value: stats.published,
      note: `${stats.drafts} draft${stats.drafts === 1 ? "" : "s"} · ${stats.scheduled} scheduled`,
      href: "/admin/articles?status=PUBLISHED",
      icon: FileText,
    },
    {
      label: "Pending comments",
      value: stats.pendingComments,
      note: "Awaiting moderation",
      href: "/admin/comments?status=PENDING",
      icon: MessageSquare,
    },
    {
      label: "New messages",
      value: stats.newMessages,
      note: "Unread contact form",
      href: "/admin/messages?status=NEW",
      icon: Mail,
    },
    {
      label: "Subscribers",
      value: stats.activeSubscribers,
      note: "Active on the list",
      href: "/admin/subscribers",
      icon: UsersRound,
    },
  ];

  const quick = [
    { label: "Books", value: stats.books, href: "/admin/books", icon: BookOpen },
    { label: "Gallery", value: stats.gallery, href: "/admin/gallery", icon: Images },
    { label: "Categories", value: stats.categories, href: "/admin/categories", icon: FileText },
    { label: "Tags", value: stats.tags, href: "/admin/tags", icon: FileText },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title={`Good to see you, ${firstName}`}
        description="A working view of the archive: drafts, the moderation queue and the latest additions."
        actions={
          <Link href="/admin/articles/new" className="admin-btn">
            <Plus className="h-4 w-4" /> New article
          </Link>
        }
      />

      {query.error === "forbidden" ? (
        <AdminNotice status="error">
          Your role does not permit that action. Ask an administrator if you need access.
        </AdminNotice>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group border border-[#d8ccb9] bg-[#fbf8f1] p-5 transition-colors hover:border-[#b8ab96]"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="font-ui text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#8a8170]">
                  {card.label}
                </p>
                <Icon className="h-4 w-4 text-[#a39a89] transition-colors group-hover:text-[#6e2b2f]" strokeWidth={1.5} />
              </div>
              <p className="mt-4 font-heading text-[2.4rem] leading-none text-[#1b1a16]">{card.value}</p>
              <p className="mt-3 border-t border-[#e7dece] pt-3 font-ui text-[0.66rem] text-[#8a8170]">{card.note}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quick.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between gap-4 border border-[#e3d9c8] bg-[#fbf8f1]/60 px-4 py-3 transition-colors hover:bg-[#fbf8f1]"
            >
              <span className="inline-flex items-center gap-2.5 font-ui text-[0.72rem] text-[#5c5548]">
                <Icon className="h-3.5 w-3.5 text-[#8a8170]" strokeWidth={1.5} />
                {item.label}
              </span>
              <span className="font-heading text-[1.2rem] text-[#1b1a16]">{item.value}</span>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-7">
          <div className="admin-card-header">
            <div>
              <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                Recently touched
              </p>
              <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Articles</h2>
            </div>
            <Link href="/admin/articles" className="admin-link font-ui text-[0.68rem]">
              All articles
            </Link>
          </div>
          {articles.length ? (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Updated</th>
                    <th className="text-right">Edit</th>
                  </tr>
                </thead>
                <tbody>
                  {articles.map((article) => (
                    <tr key={article.id}>
                      <td>
                        <Link
                          href={`/admin/articles/${article.id}`}
                          className="font-medium text-[#1b1a16] hover:text-[#6e2b2f]"
                        >
                          {article.title || article.slug}
                        </Link>
                        <p className="mt-0.5 font-ui text-[0.62rem] text-[#a39a89]">/{article.slug}</p>
                      </td>
                      <td>
                        <StatusBadge status={article.status} />
                      </td>
                      <td className="whitespace-nowrap text-[#8a8170]">{formatShortDate(article.updatedAt, "en")}</td>
                      <td className="text-right">
                        <Link href={`/admin/articles/${article.id}`} className="admin-link font-ui text-[0.68rem]">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <AdminEmptyState
                title="No articles yet"
                text="Create the first record in the archive."
                action={
                  <Link href="/admin/articles/new" className="admin-btn admin-btn-sm">
                    <PenLine className="h-3.5 w-3.5" /> New article
                  </Link>
                }
              />
            </div>
          )}
        </section>

        <div className="space-y-6 xl:col-span-5">
          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Moderation
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Pending comments</h2>
              </div>
              <Link href="/admin/comments?status=PENDING" className="admin-link font-ui text-[0.68rem]">
                Review
              </Link>
            </div>
            {comments.length ? (
              <ul className="divide-y divide-[#e7dece]">
                {comments.map((comment) => (
                  <li key={comment.id} className="px-5 py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-ui text-[0.74rem] font-medium text-[#1b1a16]">{comment.name}</p>
                      <span className="font-ui text-[0.6rem] text-[#a39a89]">{formatShortDate(comment.createdAt, "en")}</span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[0.78rem] leading-relaxed text-[#6d6658]">{comment.body}</p>
                    <p className="mt-1.5 truncate font-ui text-[0.62rem] text-[#a39a89]">
                      on {comment.articleTitle || comment.articleSlug}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center font-ui text-[0.76rem] text-[#8a8170]">
                The moderation queue is empty.
              </p>
            )}
          </section>

          <section className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">Inbox</p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Recent messages</h2>
              </div>
              <Link href="/admin/messages" className="admin-link font-ui text-[0.68rem]">
                Open inbox
              </Link>
            </div>
            {messages.length ? (
              <ul className="divide-y divide-[#e7dece]">
                {messages.map((message) => (
                  <li key={message.id} className="px-5 py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-ui text-[0.74rem] font-medium text-[#1b1a16]">{message.name}</p>
                      <StatusBadge status={message.status} />
                    </div>
                    <p className="mt-1 line-clamp-1 text-[0.8rem] text-[#6d6658]">
                      {message.subject || message.message.slice(0, 70)}
                    </p>
                    <p className="mt-1 font-ui text-[0.6rem] text-[#a39a89]">{formatShortDate(message.createdAt, "en")}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center font-ui text-[0.76rem] text-[#8a8170]">No messages yet.</p>
            )}
          </section>
        </div>
      </div>

      <section className="mt-8 border border-[#d8ccb9] bg-[#20241b] p-6 text-[#f1eadb] sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-ui text-[0.58rem] uppercase tracking-[0.18em] text-[#a9b395]">Editorial checklist</p>
            <h2 className="mt-2 font-heading text-[1.7rem] leading-tight">Before publishing a record</h2>
            <ol className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-ui text-[0.7rem] text-[#cfc7b7]">
              <li>01 · Verify the source</li>
              <li>02 · Complete both languages</li>
              <li>03 · Check the cover credit</li>
              <li>04 · Review the archive note</li>
            </ol>
          </div>
          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-2 border border-[#f1eadb]/35 px-4 py-2.5 font-ui text-[0.68rem] uppercase tracking-[0.1em] text-[#f1eadb] transition-colors hover:bg-[#f1eadb] hover:text-[#20241b]"
          >
            Begin a record <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="mt-6 border-t border-[#f1eadb]/15 pt-4 font-ui text-[0.62rem] text-[#a9b395]">
          {stats.published} published · {stats.drafts} drafts · {stats.gallery} photographs · {toBnDigits(stats.tags)} tags
        </p>
      </section>
    </>
  );
}
