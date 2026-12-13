"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="border border-[#d8ccb9] bg-[#fbf8f1] px-6 py-12">
      <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-[#8a8170]">
        Administration
      </p>
      <h1 className="mt-2 font-heading text-[1.9rem] leading-tight text-[#1b1a16]">
        Something went wrong in the workspace
      </h1>
      <p className="mt-3 max-w-xl text-[0.86rem] leading-relaxed text-[#6d6658]">
        The page could not be rendered. Your saved records are not affected. Try again, or return to the dashboard.
      </p>
      {error.digest ? (
        <p className="mt-2 font-ui text-[0.62rem] tracking-[0.08em] text-[#a39a89]">Ref: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="admin-btn">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
        <Link href="/admin" className="admin-btn admin-btn-secondary">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
