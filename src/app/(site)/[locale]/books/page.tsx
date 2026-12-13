import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import { getBooks, getSiteSettings, getProfile } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { bookSchema, breadcrumbSchema, JsonLd } from "@/lib/structured-data";
import { formatNumber, toBnDigits } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { EmptyState } from "@/components/site/empty-state";
import { Reveal } from "@/components/site/reveal";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  return buildMetadata({
    locale,
    path: "/books",
    title: dict.meta.books,
    description: dict.books.intro,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
  });
}

export default async function BooksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const [books, profile] = await Promise.all([getBooks(), getProfile()]);
  const name = locale === "bn" ? profile.nameBn : profile.nameEn;
  const featured = books[0] ?? null;
  const rest = books.slice(1);
  const num = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));

  return (
    <>
      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { label: dict.books.title },
            ]}
          />
        </div>
      </div>

      <header className="border-b border-line">
        <div className="container-page grid gap-10 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(3)} <span className="mx-2 text-line">/</span> {dict.books.kicker}
            </p>
            <h1 className="mt-5 font-heading text-display-lg font-normal text-ink">{dict.books.title}</h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.9] text-ink-soft">{dict.books.intro}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div className="flex h-full flex-col justify-between border border-line bg-paper-2/40 p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow">{dict.home.booksKicker}</p>
                <Seal className="h-8 w-8 text-burgundy/60" />
              </div>
              <div className="mt-8">
                <p className="font-heading text-[2.7rem] leading-none text-ink">
                  {locale === "bn" ? toBnDigits(String(books.length).padStart(2, "0")) : String(books.length).padStart(2, "0")}
                </p>
                <p className="mt-3 border-t border-line pt-4 text-[0.84rem] leading-relaxed text-muted">
                  {locale === "bn"
                    ? "শুধু অনুমোদিত ও যাচাইকৃত প্রকাশনার তথ্য এখানে তালিকাভুক্ত হয়।"
                    : "Only approved and verified publication records are listed here."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page py-12 sm:py-16">
        {featured ? (
          <>
            <article className="grid gap-8 border-b border-line pb-14 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="relative mx-auto aspect-[2/3] max-w-xs overflow-hidden border border-line bg-paper-3 lg:mx-0 lg:max-w-none">
                  {featured.coverImage ? (
                    <Image
                      src={featured.coverImage}
                      alt={locale === "bn" ? featured.titleBn : featured.titleEn}
                      fill
                      priority
                      sizes="(max-width: 1024px) 70vw, 30vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                      <Seal className="h-12 w-12 text-burgundy/40" />
                      <span className="font-ui text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                        {dict.books.coverNote}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="lg:col-span-8">
                <p className="eyebrow">{locale === "bn" ? "প্রথম তালিকাভুক্ত" : "First listed"}</p>
                <h2 className="mt-4 font-heading text-display-md font-normal leading-tight text-ink">
                  {locale === "bn" ? featured.titleBn : featured.titleEn}
                </h2>
                {(locale === "bn" ? featured.subtitleBn : featured.subtitleEn) ? (
                  <p className="mt-3 font-heading text-[1.2rem] leading-relaxed text-ink-soft">
                    {locale === "bn" ? featured.subtitleBn : featured.subtitleEn}
                  </p>
                ) : null}
                <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-4 font-ui text-[0.7rem]">
                  {(locale === "bn" ? featured.publisherBn : featured.publisherEn) ? (
                    <div>
                      <dt className="inline text-muted">{dict.books.publisher}: </dt>
                      <dd className="inline text-ink-soft">{locale === "bn" ? featured.publisherBn : featured.publisherEn}</dd>
                    </div>
                  ) : null}
                  {featured.year ? (
                    <div>
                      <dt className="inline text-muted">{dict.books.year}: </dt>
                      <dd className="inline text-ink-soft">{num(featured.year)}</dd>
                    </div>
                  ) : null}
                </dl>
                {(locale === "bn" ? featured.descriptionBn : featured.descriptionEn) ? (
                  <p className="mt-6 max-w-2xl whitespace-pre-line text-[1rem] leading-[1.9] text-ink-soft">
                    {locale === "bn" ? featured.descriptionBn : featured.descriptionEn}
                  </p>
                ) : null}
                {featured.purchaseUrl ? (
                  <a
                    href={featured.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn mt-8"
                  >
                    {dict.books.buy} <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </a>
                ) : (
                  <p className="mt-8 font-ui text-[0.7rem] text-muted">{dict.books.buy}: —</p>
                )}
              </div>
            </article>

            {rest.length ? (
              <section className="pt-14">
                <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-5">
                  <div>
                    <p className="eyebrow">{dict.home.booksKicker}</p>
                    <h2 className="mt-3 font-heading text-display-sm font-normal text-ink">
                      {locale === "bn" ? "আরও প্রকাশনা" : "More publications"}
                    </h2>
                  </div>
                  <p className="font-ui text-[0.64rem] text-muted">
                    {formatNumber(rest.length, locale)} {locale === "bn" ? "টি" : "titles"}
                  </p>
                </div>
                <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((book, index) => (
                    <Reveal key={book.id} delay={index * 0.04}>
                      <article className="group">
                        <div className="relative aspect-[2/3] overflow-hidden border border-line bg-paper-3">
                          {book.coverImage ? (
                            <Image
                              src={book.coverImage}
                              alt={locale === "bn" ? book.titleBn : book.titleEn}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
                              className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center p-6 text-center">
                              <Seal className="h-10 w-10 text-burgundy/35" />
                            </div>
                          )}
                        </div>
                        <h3 className="mt-4 font-heading text-[1.3rem] leading-snug text-ink">
                          {locale === "bn" ? book.titleBn : book.titleEn}
                        </h3>
                        <p className="mt-1 font-ui text-[0.66rem] text-muted">
                          {[
                            locale === "bn" ? book.publisherBn : book.publisherEn,
                            book.year ? num(book.year) : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        {book.purchaseUrl ? (
                          <a
                            href={book.purchaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 font-ui text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-burgundy"
                          >
                            {dict.books.buy} <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </article>
                    </Reveal>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <EmptyState
                title={dict.books.emptyTitle}
                text={dict.books.emptyText}
                action={
                  <Link href={`/${locale}/contact`} className="btn">
                    {locale === "bn" ? "প্রকাশনার তথ্য জানান" : "Share publication details"}{" "}
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </Link>
                }
              />

              <section className="mt-12 border-t border-line pt-8">
                <p className="eyebrow">{locale === "bn" ? "একটি সম্পূর্ণ তালিকার জন্য যা প্রয়োজন" : "What a complete record needs"}</p>
                <ul className="mt-5 divide-y divide-line border-y border-line">
                  {[
                    {
                      bn: "বইয়ের শিরোনাম ও উপশিরোনাম",
                      en: "Title and subtitle",
                    },
                    {
                      bn: "প্রকাশকের নাম ও প্রকাশকাল",
                      en: "Publisher and publication date",
                    },
                    {
                      bn: "সংস্করণ, প্রচ্ছদ ও গ্রন্থপরিচয়",
                      en: "Edition, cover and synopsis",
                    },
                    {
                      bn: "প্রাপ্তির নির্ভরযোগ্য লিংক",
                      en: "A reliable purchase link",
                    },
                  ].map((item, index) => (
                    <li key={item.en} className="flex items-baseline gap-4 py-4">
                      <span className="font-ui text-[0.62rem] tracking-[0.12em] text-muted">
                        {locale === "bn" ? toBnDigits(String(index + 1).padStart(2, "0")) : String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[0.95rem] text-ink-soft">{locale === "bn" ? item.bn : item.en}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="lg:col-span-3 lg:col-start-10">
              <div className="border border-line bg-paper-2/40 p-6">
                <Seal className="h-9 w-9 text-burgundy/60" />
                <p className="mt-5 eyebrow">{dict.about.verification}</p>
                <p className="mt-3 text-[0.9rem] leading-[1.85] text-ink-soft">
                  {locale === "bn"
                    ? "কোনো তথ্য অনুমান বা অনানুষ্ঠানিক সূত্র থেকে প্রকাশ করা হয় না। প্রকাশক, লেখক বা পাঠক—যে কেউ যাচাইযোগ্য তথ্য পাঠাতে পারেন।"
                    : "Nothing is published from guesswork or informal sources. Publishers, readers and the author are all welcome to send verifiable records."}
                </p>
                <Link
                  href={`/${locale}/contact`}
                  className="mt-6 inline-flex items-center gap-2 font-ui text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-burgundy"
                >
                  {dict.nav.contact} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-8 border-t border-line pt-6">
                <BookOpen className="h-5 w-5 text-muted" strokeWidth={1.5} />
                <p className="mt-3 font-ui text-[0.64rem] leading-relaxed text-muted">
                  {locale === "bn"
                    ? "প্রকাশনার তালিকা যাচাইয়ের পর অ্যাডমিন ড্যাশবোর্ড থেকে যুক্ত ও হালনাগাদ করা যায়।"
                    : "Publication records can be added and updated from the admin dashboard once verified."}
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.nav.home, url: `/${locale}` },
            { name: dict.books.title, url: `/${locale}/books` },
          ]),
          ...books.map((book) => bookSchema(book, locale, name)),
        ]}
      />
    </>
  );
}
