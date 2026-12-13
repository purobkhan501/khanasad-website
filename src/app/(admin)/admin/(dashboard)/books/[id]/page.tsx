import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminBook } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminNotice, AdminPageHeader } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { BookForm, type BookFormInitial } from "@/components/admin/book-form";
import { deleteBook } from "@/actions/admin-books";

export const metadata: Metadata = { title: "Edit book" };
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EditBookPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const book = await getAdminBook(id);
  if (!book) notFound();

  const initial: BookFormInitial = {
    id: book.id,
    titleBn: book.titleBn,
    titleEn: book.titleEn,
    subtitleBn: book.subtitleBn ?? "",
    subtitleEn: book.subtitleEn ?? "",
    descriptionBn: book.descriptionBn ?? "",
    descriptionEn: book.descriptionEn ?? "",
    publisherBn: book.publisherBn ?? "",
    publisherEn: book.publisherEn ?? "",
    year: book.year ? String(book.year) : "",
    purchaseUrl: book.purchaseUrl ?? "",
    coverImage: book.coverImage ?? "",
    featured: book.featured,
    sortOrder: String(book.sortOrder),
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Publications"
        title={book.titleBn}
        description={`${book.titleEn} · Updated ${formatShortDate(book.updatedAt, "en")}`}
        actions={
          <>
            <Link href="/admin/books" className="admin-btn admin-btn-secondary">
              <ArrowLeft className="h-4 w-4" /> All books
            </Link>
            <Link href="/bn/books" target="_blank" className="admin-btn admin-btn-secondary">
              <ExternalLink className="h-4 w-4" /> Public page
            </Link>
            <DeleteForm
              action={deleteBook}
              id={book.id}
              label="Delete"
              confirmText={`Delete “${book.titleBn}” from the bibliography?`}
            />
          </>
        }
      />
      {query.saved ? <AdminNotice status="success">The book was saved.</AdminNotice> : null}
      <BookForm initial={initial} />
    </>
  );
}
