"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Seal } from "@/components/site/seal";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { LanguageSwitcher } from "@/components/site/language-switcher";

export function SiteHeader({ locale, name }: { locale: Locale; name: string }) {
  const dict = getDictionary(locale);
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);

  const links = [
    { key: "home", href: `/${locale}`, label: dict.nav.home },
    { key: "about", href: `/${locale}/about`, label: dict.nav.about },
    { key: "writings", href: `/${locale}/writings`, label: dict.nav.writings },
    { key: "books", href: `/${locale}/books`, label: dict.nav.books },
    { key: "gallery", href: `/${locale}/gallery`, label: dict.nav.gallery },
    { key: "contact", href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const shortName = name.split(/\s+/).slice(-1)[0] || name;

  return (
    <header id="top" className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="container-page flex h-[4.6rem] items-center justify-between gap-4">
        <Link href={`/${locale}`} className="group flex items-center gap-3" aria-label={`${name} — ${dict.nav.home}`}>
          <Seal className="h-9 w-9 text-burgundy transition-transform duration-500 group-hover:rotate-[8deg]" />
          <span className="leading-none">
            <span className="hidden font-heading text-[1.02rem] font-medium tracking-[0.01em] text-ink sm:block">
              {name}
            </span>
            <span className="block font-heading text-[1.05rem] font-medium text-ink sm:hidden">{shortName}</span>
            <span className="mt-1.5 block font-ui text-[0.51rem] uppercase tracking-[0.2em] text-muted sm:text-[0.53rem]">
              {locale === "bn" ? "লেখক · প্রবন্ধকার · চিন্তক" : "Writer · Essayist · Thinker"}
            </span>
          </span>
        </Link>

        <nav aria-label={locale === "bn" ? "প্রধান মেনু" : "Primary"} className="hidden items-center gap-6 lg:flex">
          {links.map((link) => {
            const active =
              link.key === "home"
                ? pathname === link.href || pathname === `${link.href}/`
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-2 font-ui text-[0.78rem] tracking-[0.03em] transition-colors",
                  active ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px bg-burgundy transition-all duration-300",
                    active ? "w-full" : "w-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href={`/${locale}/writings#search`}
            aria-label={dict.nav.search}
            className="inline-flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-ink"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.5} />
          </Link>
          <ThemeToggle />
          <div className="mx-1 hidden h-4 w-px bg-line sm:block" />
          <LanguageSwitcher locale={locale} className="hidden sm:flex" />
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={dict.nav.menu}
            aria-expanded={open}
            className="ml-1 inline-flex h-9 w-9 items-center justify-center text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "fixed inset-0 z-50 flex flex-col bg-paper transition-all duration-300 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.menu}
        aria-hidden={!open}
      >
        <div className="container-page flex h-[4.6rem] shrink-0 items-center justify-between border-b border-line">
          <span className="flex items-center gap-3">
            <Seal className="h-9 w-9 text-burgundy" />
            <span className="font-heading text-lg text-ink">{name}</span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={dict.nav.close}
            className="inline-flex h-10 w-10 items-center justify-center text-ink"
            autoFocus={open}
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
        <nav className="container-page flex flex-1 flex-col justify-center gap-1 py-8" aria-label={dict.nav.menu}>
          {links.map((link, index) => (
            <Link
              key={link.key}
              href={link.href}
              onClick={() => setOpen(false)}
              className="group flex items-baseline justify-between border-b border-line py-4"
            >
              <span className="font-heading text-[2rem] font-normal text-ink transition-colors group-hover:text-burgundy">
                {link.label}
              </span>
              <span className="font-ui text-[0.6rem] tracking-[0.2em] text-muted">
                {locale === "bn" ? `০${index + 1}` : `0${index + 1}`}
              </span>
            </Link>
          ))}
        </nav>
        <div className="container-page flex shrink-0 items-center justify-between border-t border-line py-5">
          <LanguageSwitcher locale={locale} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
