import Link from "next/link";
import { Mail, Rss } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n";
import type { AuthorProfile, SiteSettings, SocialLink } from "@/lib/db/schema";
import type { CategoryWithCount } from "@/lib/queries";
import { Seal } from "@/components/site/seal";
import { SocialIcon } from "@/components/site/social-icon";
import { toBnDigits } from "@/lib/utils";

export function SiteFooter({
  locale,
  settings,
  profile,
  socials,
  categories,
}: {
  locale: Locale;
  settings: SiteSettings;
  profile: AuthorProfile;
  socials: SocialLink[];
  categories: CategoryWithCount[];
}) {
  const dict = getDictionary(locale);
  const name = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;
  const note = locale === "bn" ? settings.footerNoteBn : settings.footerNoteEn;
  const year = new Date().getFullYear();
  const yearLabel = locale === "bn" ? toBnDigits(year) : String(year);
  const pages = [
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/writings`, label: dict.nav.writings },
    { href: `/${locale}/books`, label: dict.nav.books },
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <footer className="border-t border-line bg-paper-2/60">
      <div className="container-page py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href={`/${locale}`} className="inline-flex items-center gap-3">
              <Seal className="h-11 w-11 text-burgundy" />
              <span className="font-heading text-[1.45rem] leading-tight text-ink">{name}</span>
            </Link>
            <p className="mt-6 max-w-sm text-[0.98rem] leading-relaxed text-ink-soft">{note}</p>
            <p className="mt-6 font-ui text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              {locale === "bn" ? profile.identityBn : profile.identityEn}
            </p>
            <div className="mt-8 flex items-center gap-4">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
              <a
                href="/rss.xml"
                aria-label="RSS"
                title="RSS"
                className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
              >
                <Rss className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 lg:col-start-7">
            <h2 className="eyebrow">{dict.footer.explore}</h2>
            <ul className="mt-5 space-y-3">
              {pages.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="text-[0.92rem] text-ink-soft transition-colors hover:text-ink">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="eyebrow">{dict.footer.archive}</h2>
            <ul className="mt-5 space-y-3">
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/${locale}/writings?category=${category.slug}`}
                    className="text-[0.92rem] text-ink-soft transition-colors hover:text-ink"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="eyebrow">{dict.footer.connect}</h2>
            <ul className="mt-5 space-y-3">
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="inline-flex items-center gap-2 text-[0.92rem] text-ink-soft transition-colors hover:text-ink"
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {dict.footer.contact}
                  </a>
                </li>
              ) : (
                <li>
                  <Link href={`/${locale}/contact`} className="text-[0.92rem] text-ink-soft hover:text-ink">
                    {dict.footer.contact}
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href={`/${locale}#newsletter`}
                  className="text-[0.92rem] text-ink-soft transition-colors hover:text-ink"
                >
                  {dict.footer.newsletter}
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="text-[0.92rem] text-ink-soft transition-colors hover:text-ink"
                >
                  {locale === "bn" ? "সাইটম্যাপ" : "Sitemap"}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-ui text-[0.68rem] tracking-[0.03em] text-muted">
            © {yearLabel} {name}. {dict.footer.rights}.
          </p>
          <div className="flex items-center gap-5">
            <p className="font-ui text-[0.64rem] uppercase tracking-[0.12em] text-muted">{dict.footer.madeWith}</p>
            <a
              href="#top"
              className="inline-flex items-center gap-1 font-ui text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
            >
              {dict.footer.backToTop} ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
