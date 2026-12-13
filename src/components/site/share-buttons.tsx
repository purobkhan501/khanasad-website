"use client";

import { useEffect, useState } from "react";
import { Share2, Link2, Printer, Mail, Check } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ShareButtons({
  url,
  title,
  locale,
  className,
  vertical = false,
}: {
  url: string;
  title: string;
  locale: Locale;
  className?: string;
  vertical?: boolean;
}) {
  const dict = getDictionary(locale);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(dict.common.copy, url);
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url });
    } catch {
      // The user cancelled the native share sheet.
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const links = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      glyph: "f",
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      glyph: "𝕏",
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      glyph: "W",
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodedUrl}`,
      glyph: "@",
    },
  ];

  return (
    <div className={cn("flex flex-wrap items-center gap-2", vertical && "sm:flex-col sm:items-start", className)}>
      {canShare ? (
        <button
          type="button"
          onClick={share}
          aria-label={dict.common.share}
          className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <Share2 className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </button>
      ) : null}
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${dict.common.share} — ${link.label}`}
          title={link.label}
          className="inline-flex h-9 w-9 items-center justify-center border border-line font-ui text-[0.72rem] text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          {link.glyph}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={dict.common.copy}
        title={copied ? dict.common.copied : dict.article.copyLink}
        className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
      >
        {copied ? <Check className="h-[15px] w-[15px] text-olive" strokeWidth={1.5} /> : <Link2 className="h-[15px] w-[15px]" strokeWidth={1.5} />}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        aria-label={dict.article.print}
        title={dict.article.print}
        className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
      >
        <Printer className="h-[15px] w-[15px]" strokeWidth={1.5} />
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? dict.common.copied : ""}
      </span>
    </div>
  );
}
