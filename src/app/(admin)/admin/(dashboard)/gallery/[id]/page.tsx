import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminGalleryImage } from "@/lib/admin/queries";
import { AdminNotice, AdminPageHeader } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { GalleryForm, type GalleryFormInitial } from "@/components/admin/gallery-form";
import { deleteGalleryImage } from "@/actions/admin-gallery";

export const metadata: Metadata = { title: "Edit photograph" };
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EditGalleryImagePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const image = await getAdminGalleryImage(id);
  if (!image) notFound();

  const initial: GalleryFormInitial = {
    id: image.id,
    src: image.src,
    altBn: image.altBn,
    altEn: image.altEn,
    captionBn: image.captionBn ?? "",
    captionEn: image.captionEn ?? "",
    credit: image.credit ?? "",
    creditUrl: image.creditUrl ?? "",
    category: image.category,
    takenAt: image.takenAt ?? "",
    isPlaceholder: image.isPlaceholder,
    sortOrder: String(image.sortOrder),
    width: String(image.width),
    height: String(image.height),
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Photographs"
        title={image.altBn}
        description={image.credit ? `Credit: ${image.credit}` : "No credit recorded yet."}
        actions={
          <>
            <Link href="/admin/gallery" className="admin-btn admin-btn-secondary">
              <ArrowLeft className="h-4 w-4" /> All photographs
            </Link>
            <Link href="/bn/gallery" target="_blank" className="admin-btn admin-btn-secondary">
              <ExternalLink className="h-4 w-4" /> Public gallery
            </Link>
            <DeleteForm
              action={deleteGalleryImage}
              id={image.id}
              label="Delete"
              confirmText={`Delete the photograph record “${image.altBn}”? The uploaded file stays on disk.`}
            />
          </>
        }
      />
      {query.saved ? <AdminNotice status="success">The photograph was saved.</AdminNotice> : null}
      <GalleryForm initial={initial} />
    </>
  );
}
