"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";

function ToolbarButton({
  onClick,
  active,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center border border-transparent text-[#5c5548] transition-colors hover:border-[#d8ccb9] hover:bg-[#f4ecdd] hover:text-[#1b1a16] disabled:opacity-40",
        active && "border-[#d8ccb9] bg-[#ece1cd] text-[#1b1a16]",
      )}
    >
      {children}
    </button>
  );
}

export function TiptapEditor({
  name,
  initialContent,
  placeholder,
  locale,
  error,
}: {
  name: string;
  initialContent: string;
  placeholder: string;
  locale: "bn" | "en";
  error?: string;
}) {
  const [html, setHtml] = useState(initialContent || "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: initialContent || "<p></p>",
    editorProps: {
      attributes: {
        class: cn(
          "focus:outline-none min-h-[22rem] px-4 py-4 text-[0.95rem] leading-[1.9] text-[#2c2a24]",
          locale === "bn" ? "font-[var(--font-bangla-serif)]" : "font-[var(--font-body)]",
        ),
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: instance }) => {
      const next = instance.getHTML();
      setHtml(next === "<p></p>" ? "" : next);
    },
  });

  async function uploadAndInsert(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setUploadError(result.error ?? "The image could not be uploaded.");
        return;
      }
      editor?.chain().focus().setImage({ src: result.url, alt: "" }).run();
    } catch {
      setUploadError("The image could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="border border-[#d8ccb9] bg-[#fffdf8]">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-[#e3d9c8] bg-[#f7f2e7] px-1.5 py-1">
          <ToolbarButton
            label="Bold"
            active={editor?.isActive("bold")}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Italic"
            active={editor?.isActive("italic")}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic className="h-3.5 w-3.5" />
          </ToolbarButton>
          <span className="mx-1 h-4 w-px bg-[#d8ccb9]" aria-hidden="true" />
          <ToolbarButton
            label="Heading 2"
            active={editor?.isActive("heading", { level: 2 })}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Heading 3"
            active={editor?.isActive("heading", { level: 3 })}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>
          <span className="mx-1 h-4 w-px bg-[#d8ccb9]" aria-hidden="true" />
          <ToolbarButton
            label="Bullet list"
            active={editor?.isActive("bulletList")}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Numbered list"
            active={editor?.isActive("orderedList")}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            label="Quote"
            active={editor?.isActive("blockquote")}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            <Quote className="h-3.5 w-3.5" />
          </ToolbarButton>
          <span className="mx-1 h-4 w-px bg-[#d8ccb9]" aria-hidden="true" />
          <ToolbarButton
            label="Insert image"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
          </ToolbarButton>
          <span className="mx-1 h-4 w-px bg-[#d8ccb9]" aria-hidden="true" />
          <ToolbarButton
            label="Undo"
            disabled={!editor?.can().chain().focus().undo().run()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            label="Redo"
            disabled={!editor?.can().chain().focus().redo().run()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <span className="ml-auto hidden pr-2 font-ui text-[0.56rem] uppercase tracking-[0.12em] text-[#a39a89] sm:block">
            {locale === "bn" ? "বাংলা সংস্করণ" : "English version"}
          </span>
        </div>

        <EditorContent editor={editor} className="admin-tiptap" />

        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void uploadAndInsert(file);
        }} />
      </div>

      <input type="hidden" name={name} value={html} />
      {uploadError ? (
        <p role="alert" className="mt-1.5 font-ui text-[0.64rem] text-[#6e2b2f]">
          {uploadError}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-1.5 font-ui text-[0.64rem] font-medium text-[#6e2b2f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
