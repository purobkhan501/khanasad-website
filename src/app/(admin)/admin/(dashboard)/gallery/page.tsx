import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Images, PenLine, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getAdminGallery } from "@/lib/admin/queries";
import { GALLERY_CATEGORY_LABELS } from "@/lib/constants";
import { AdminPageHeader, AdminNotice, AdminEmptyState } from "@/components/admin/ui";
import { DeleteForm } from "@/components/admin/delete-form";
import { deleteGalleryImage } from "@/actions/admin-gallery";

export const metadata: Metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminGalleryPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const query = await searchParams;
  const images = await getAdminGallery();

  return (
    <>
      <AdminPageHeader
        eyebrow="Photographs"
        title="Gallery"
        description="Portraits, events and publication photographs. Every image needs a description, and any placeholder must be labelled as such."
        actions={
          <Link href="/admin/gallery/new" className="admin-btn">
            <Plus className="h-4 w-4" /> Add photograph
          </Link>
        }
      />

      {query.saved ? <AdminNotice status="success">The photograph was saved.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The photograph record was deleted.</AdminNotice> : null}
      {query.error ? <AdminNotice status="error">That action could not be completed.</AdminNotice> : null}

      {images.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image) => (
            <article key={image.id} className="admin-card overflow-hidden">
              <div className="relative aspect-[4/3] bg-[#f4ecdd]">
                <Image
                  src={image.src}
                  alt={image.altEn}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="object-cover"
                />
                {image.isPlaceholder ? (
                  <span className="absolute left-2 top-2 border border-[#dfcba5] bg-[#f8f0df]/95 px-2 py-0.5 font-ui text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-[#8a6626]">
                    Placeholder
                  </span>
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-ui text-[0.56rem] font-semibold uppercase tracking-[0.12em] text-[#8a8170]">
                  {GALLERY_CATEGORY_LABELS[image.category].bn} · {GALLERY_CATEGORY_LABELS[image.category].en}
                </p>
                <p className="mt-1.5 line-clamp-2 font-heading text-[1.05rem] leading-snug text-[#1b1a16]">
                  {image.altBn}
                </p>
                <p className="mt-1 line-clamp-1 font-ui text-[0.66rem] text-[#8a8170]">{image.altEn}</p>
                <p className="mt-2 font-ui text-[0.6rem] text-[#a39a89]">
                  {image.takenAt ? `Taken ${image.takenAt}` : "Date not recorded"}
                  {image.credit ? ` · ${image.credit}` : ""}
                </p>
                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#e7dece] pt-3">
                  <Link href={`/admin/gallery/${image.id}`} className="admin-btn admin-btn-secondary admin-btn-sm">
                    <PenLine className="h-3.5 w-3.5" /> Edit
                  </Link>
                  <DeleteForm
                    action={deleteGalleryImage}
                    id={image.id}
                    label="Delete"
                    confirmText={`Delete the photograph record “${image.altBn}”? The uploaded file stays on disk.`}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <AdminEmptyState
          title="The gallery is empty"
          text="Add authentic photographs with permission, or clearly labelled placeholders while the family supplies originals."
          action={
            <Link href="/admin/gallery/new" className="admin-btn admin-btn-sm">
              <Images className="h-3.5 w-3.5" /> Add a photograph
            </Link>
          }
        />
      )}
    </>
  );
}
