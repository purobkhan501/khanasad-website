import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getSiteSettings, getProfile, getSocialLinks, getCategoryIndex } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { fontVariables } from "@/lib/fonts";
import { themeScript } from "@/lib/theme-script";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { AnnouncementBar } from "@/components/site/announcement-bar";
import { JsonLd, personSchema, websiteSchema } from "@/lib/structured-data";
import "@/app/globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const settings = await getSiteSettings();
  const title = locale === "bn" ? settings.seoTitleBn : settings.seoTitleEn;
  const description = locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn;
  const meta = buildMetadata({
    locale,
    path: "/",
    title: title || settings.siteNameEn,
    description: description || "",
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
    absoluteTitle: true,
  });
  return {
    ...meta,
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    title: {
      default: title || settings.siteNameEn,
      template: `%s | ${locale === "bn" ? settings.siteNameBn : settings.siteNameEn}`,
    },
    description,
    authors: [{ name: locale === "bn" ? settings.siteNameBn : settings.siteNameEn }],
    creator: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    icons: {
      icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
      apple: "/icon-192.png",
    },
    manifest: "/manifest.webmanifest",
    formatDetection: { email: false, address: false, telephone: false },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  const [settings, profile, socials, categories] = await Promise.all([
    getSiteSettings(),
    getProfile(),
    getSocialLinks(),
    getCategoryIndex(locale),
  ]);

  const name = locale === "bn" ? settings.siteNameBn : settings.siteNameEn;
  const notice = locale === "bn" ? settings.archiveNoticeBn : settings.archiveNoticeEn;

  return (
    <html lang={locale === "bn" ? "bn-BD" : "en"} suppressHydrationWarning className={`${fontVariables} lang-${locale}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[100] bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {locale === "bn" ? "মূল লেখায় যান" : "Skip to content"}
        </a>
        <AnnouncementBar locale={locale} text={notice ?? ""} show={settings.showArchiveNotice} />
        <SiteHeader locale={locale} name={name} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter
          locale={locale}
          settings={settings}
          profile={profile}
          socials={socials}
          categories={categories}
        />
        <JsonLd
          data={[personSchema(locale, profile, settings, socials), websiteSchema(locale, settings)]}
        />
      </body>
    </html>
  );
}
