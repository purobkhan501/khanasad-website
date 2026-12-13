import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { AdminPageHeader } from "@/components/admin/ui";
import { GalleryForm, type GalleryFormInitial } from "@/components/admin/gallery-form";

export const metadata: Metadata = { title: "Add photograph" };
export const dynamic = "force-dynamic";

export default async function NewGalleryImagePage() {
  await requireUser();
  const initial: GalleryFormInitial = {
    id: null,
    src: "",
    altBn: "",
    altEn: "",
    captionBn: "",
    captionEn: "",
    credit: "",
    creditUrl: "",
    category: "PERSONAL",
    takenAt: "",
    isPlaceholder: true,
    sortOrder: "0",
    width: "1600",
    height: "1200",
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Photographs"
        title="Add a photograph"
        description="Upload a licensed image, describe it in both languages and record its credit. Placeholder images must remain clearly marked."
        actions={
          <Link href="/admin/gallery" className="admin-btn admin-btn-secondary">
            <ArrowLeft className="h-4 w-4" /> All photographs
          </Link>
        }
      />
      <GalleryForm initial={initial} />
    </>
  );
}
