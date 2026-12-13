import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-start justify-center border border-dashed border-[#cfc2ad] bg-[#fbf8f1] px-6 py-14">
      <FileQuestion className="h-7 w-7 text-[#a39a89]" strokeWidth={1.4} />
      <p className="mt-5 font-ui text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-[#8a8170]">
        Administration
      </p>
      <h1 className="mt-2 font-heading text-[2rem] leading-tight text-[#1b1a16]">That record does not exist</h1>
      <p className="mt-3 max-w-lg text-[0.86rem] leading-relaxed text-[#6d6658]">
        The item may have been deleted, or the address may be wrong. Nothing has been changed.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/admin" className="admin-btn">
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </Link>
        <Link href="/admin/articles" className="admin-btn admin-btn-secondary">
          Articles
        </Link>
      </div>
    </div>
  );
}
