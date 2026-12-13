import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, PenLine, Plus, Star } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminBooks } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice, AdminEmptyState } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { deleteBook } from "@/actions/admin-books";

export const metadata: Metadata = { title: "Books" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminBooksPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const books = await getAdminBooks();

  return (
    <>
      <AdminPageHeader
        eyebrow="Publications"
        title="Books"
        description="A verified bibliography. Every record here appears on the public books page; an empty table means the archive has no confirmed publication details yet."
        actions={
          <Link href="/admin/books/new" className="admin-btn">
            <Plus className="h-4 w-4" /> New book
          </Link>
        }
      />

      {query.deleted ? <AdminNotice status="success">The book was deleted.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      {books.length ? (
        <section className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Publisher</th>
                <th>Year</th>
                <th>Order</th>
                <th>Updated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-10 shrink-0 overflow-hidden border border-[#e3d9c8] bg-[#f4ecdd]">
                        {book.coverImage ? (
                          <Image src={book.coverImage} alt="" fill sizes="40px" className="object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center">
                            <BookOpen className="h-4 w-4 text-[#a39a89]" strokeWidth={1.4} />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/books/${book.id}`}
                          className="inline-flex items-center gap-1.5 font-medium text-[#1b1a16] hover:text-[#6e2b2f]"
                        >
                          {book.titleBn}
                          {book.featured ? <Star className="h-3 w-3 fill-[#9a7c4b] text-[#9a7c4b]" /> : null}
                        </Link>
                        <p className="mt-0.5 font-ui text-[0.64rem] text-[#8a8170]">{book.titleEn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[#6d6658]">{book.publisherBn || book.publisherEn || "—"}</td>
                  <td className="text-[#6d6658]">{book.year ?? "—"}</td>
                  <td className="text-[#6d6658]">{book.sortOrder}</td>
                  <td className="whitespace-nowrap text-[#8a8170]">{formatShortDate(book.updatedAt, "en")}</td>
                  <td className="whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link href={`/admin/books/${book.id}`} className="admin-btn admin-btn-secondary admin-btn-sm">
                        <PenLine className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <DeleteForm
                        action={deleteBook}
                        id={book.id}
                        label="Delete"
                        confirmText={`Delete “${book.titleBn}” from the bibliography?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <AdminEmptyState
          title="No books have been verified yet"
          text="The public books page will show an honest empty state until a publisher, a physical copy or another reliable record is available."
          action={
            <Link href="/admin/books/new" className="admin-btn admin-btn-sm">
              <Plus className="h-3.5 w-3.5" /> Add the first book
            </Link>
          }
        />
      )}
    </>
  );
}
