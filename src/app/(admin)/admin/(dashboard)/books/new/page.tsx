import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { AdminPageHeader } from "@/components/admin/ui";
import { BookForm, type BookFormInitial } from "@/components/admin/book-form";

export const metadata: Metadata = { title: "New book" };
export const dynamic = "force-dynamic";

export default async function NewBookPage() {
  await requireUser();
  const initial: BookFormInitial = {
    id: null,
    titleBn: "",
    titleEn: "",
    subtitleBn: "",
    subtitleEn: "",
    descriptionBn: "",
    descriptionEn: "",
    publisherBn: "",
    publisherEn: "",
    year: "",
    purchaseUrl: "",
    coverImage: "",
    featured: false,
    sortOrder: "0",
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Publications"
        title="New book"
        description="Add only details you can verify. Both language titles are required; the rest can remain empty."
        actions={
          <Link href="/admin/books" className="admin-btn admin-btn-secondary">
            <ArrowLeft className="h-4 w-4" /> All books
          </Link>
        }
      />
      <BookForm initial={initial} />
    </>
  );
}
