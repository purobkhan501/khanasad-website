"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const ASPECTS = {
  video: "aspect-video",
  portrait: "aspect-[3/4]",
  book: "aspect-[2/3]",
  square: "aspect-square",
} as const;

export function ImageField({
  name,
  label,
  defaultValue,
  hint,
  error,
  aspect = "video",
  required,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  hint?: string;
  error?: string;
  aspect?: keyof typeof ASPECTS;
  required?: boolean;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setMessage(result.error ?? "The image could not be uploaded.");
        return;
      }
      setValue(result.url);
    } catch {
      setMessage("The image could not be uploaded. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="admin-label">{label}</span>
      <div className="grid gap-3 sm:grid-cols-[9rem_1fr]">
        <div
          className={cn(
            "relative overflow-hidden border border-[#d8ccb9] bg-[#f4ecdd]",
            ASPECTS[aspect],
          )}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#a39a89]">
              <ImagePlus className="h-5 w-5" strokeWidth={1.4} />
              <span className="font-ui text-[0.56rem] uppercase tracking-[0.12em]">No image</span>
            </span>
          )}
        </div>

        <div className="space-y-2">
          <input
            type="text"
            name={name}
            value={value}
            required={required}
            onChange={(event) => setValue(event.target.value.trim())}
            placeholder="/uploads/2026/12/photo.webp"
            className="admin-input font-mono text-[0.72rem]"
            aria-label={`${label} path`}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="admin-btn admin-btn-secondary admin-btn-sm"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => setValue("")}
                className="admin-btn admin-btn-secondary admin-btn-sm"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear
              </button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <p className="font-ui text-[0.62rem] leading-relaxed text-[#8a8170]">
            {message ?? hint ?? "JPEG, PNG or WebP · maximum 10 MB. Images are converted to WebP and resized to 2200px."}
          </p>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 font-ui text-[0.64rem] font-medium text-[#6e2b2f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
