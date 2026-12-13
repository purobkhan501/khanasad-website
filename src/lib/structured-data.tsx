import type { Locale } from "@/lib/i18n";
import type { AuthorProfile, Book, SiteSettings, SocialLink } from "@/lib/db/schema";
import { absoluteUrl } from "@/lib/utils";

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function personSchema(
  locale: Locale,
  profile: AuthorProfile,
  settings: SiteSettings,
  socials: SocialLink[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: locale === "bn" ? profile.nameBn : profile.nameEn,
    alternateName: locale === "bn" ? profile.nameEn : profile.nameBn,
    url: absoluteUrl(`/${locale}`),
    jobTitle: locale === "bn" ? profile.identityBn : profile.identityEn,
    description: locale === "bn" ? profile.introBn : profile.introEn,
    image: profile.portraitImage ? absoluteUrl(profile.portraitImage) : absoluteUrl("/images/og-default.png"),
    knowsLanguage: ["bn", "en"],
    sameAs: socials.map((social) => social.url),
    mainEntityOfPage: absoluteUrl(`/${locale}/about`),
    ...(profile.email ? { email: profile.email } : {}),
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
  };
}

export function websiteSchema(locale: Locale, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    url: absoluteUrl(`/${locale}`),
    inLanguage: locale === "bn" ? "bn-BD" : "en",
    description: locale === "bn" ? settings.seoDescriptionBn : settings.seoDescriptionEn,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl(`/${locale}/writings?search={search_term_string}`),
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function articleSchema(options: {
  locale: Locale;
  title: string;
  description: string;
  slug: string;
  image: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
  category: string | null;
  authorName: string;
  keywords?: string[];
}) {
  const url = absoluteUrl(`/${options.locale}/writings/${options.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: options.title,
    description: options.description,
    image: [absoluteUrl(options.image || "/images/og-default.png")],
    datePublished: options.publishedAt?.toISOString(),
    dateModified: options.updatedAt.toISOString(),
    inLanguage: options.locale === "bn" ? "bn-BD" : "en",
    author: {
      "@type": "Person",
      name: options.authorName,
      url: absoluteUrl(`/${options.locale}/about`),
    },
    publisher: {
      "@type": "Person",
      name: options.authorName,
      url: absoluteUrl(`/${options.locale}`),
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    articleSection: options.category ?? undefined,
    keywords: options.keywords?.length ? options.keywords.join(", ") : undefined,
  };
}

export function bookSchema(book: Book, locale: Locale, authorName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: locale === "bn" ? book.titleBn : book.titleEn,
    author: { "@type": "Person", name: authorName, url: absoluteUrl(`/${locale}/about`) },
    inLanguage: locale === "bn" ? "bn-BD" : "en",
    image: book.coverImage ? absoluteUrl(book.coverImage) : undefined,
    description: (locale === "bn" ? book.descriptionBn : book.descriptionEn) ?? undefined,
    publisher: (locale === "bn" ? book.publisherBn : book.publisherEn) ?? undefined,
    datePublished: book.year ? String(book.year) : undefined,
    url: book.purchaseUrl ?? absoluteUrl(`/${locale}/books`),
    ...(book.purchaseUrl
      ? // Stock status is not tracked, so it is deliberately not claimed here.
        { offers: { "@type": "Offer", url: book.purchaseUrl } }
      : {}),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}
