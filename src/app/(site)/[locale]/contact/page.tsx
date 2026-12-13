import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageSquare, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, getDictionary } from "@/lib/i18n";
import { getProfile, getSiteSettings, getSocialLinks } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, JsonLd } from "@/lib/structured-data";
import { absoluteUrl, toBnDigits } from "@/lib/utils";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ContactForm } from "@/components/site/contact-form";
import { SocialIcon } from "@/components/site/social-icon";
import { Seal } from "@/components/site/seal";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "bn";
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  return buildMetadata({
    locale,
    path: "/contact",
    title: dict.meta.contact,
    description: dict.contact.intro,
    siteName: locale === "bn" ? settings.siteNameBn : settings.siteNameEn,
    image: settings.ogImage,
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const dict = getDictionary(locale);

  const [settings, profile, socials] = await Promise.all([getSiteSettings(), getProfile(), getSocialLinks()]);
  const email = settings.contactEmail || profile.email;
  const location = locale === "bn" ? profile.locationBn : profile.locationEn;
  const num = (value: number) => (locale === "bn" ? toBnDigits(value) : String(value));

  const enquiries = [
    {
      bn: "লেখা, অনুবাদ ও প্রকাশনা",
      en: "Writing, translation & publication",
      noteBn: "নতুন লেখা, অনুবাদের অনুমতি বা প্রকাশনার প্রস্তাব।",
      noteEn: "New writing, translation permissions or publication proposals.",
    },
    {
      bn: "সাক্ষাৎকার ও সাহিত্যিক আয়োজন",
      en: "Interviews & literary events",
      noteBn: "সাক্ষাৎকার, আলোচনা বা অনুষ্ঠানের আমন্ত্রণ।",
      noteEn: "Interviews, conversations or invitations to events.",
    },
    {
      bn: "তথ্য সংশোধন ও আলোকচিত্র",
      en: "Corrections & photographs",
      noteBn: "জীবনী, প্রকাশনা বা গ্যালারির কোনো তথ্যের সংশোধন।",
      noteEn: "Corrections to biography, publication records or the gallery.",
    },
  ];

  return (
    <>
      <div className="border-b border-line bg-paper-2/30">
        <div className="container-page py-5">
          <Breadcrumbs
            label={locale === "bn" ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            items={[
              { href: `/${locale}`, label: dict.nav.home },
              { label: dict.contact.title },
            ]}
          />
        </div>
      </div>

      <header className="border-b border-line">
        <div className="container-page grid gap-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="eyebrow">
              {num(6)} <span className="mx-2 text-line">/</span> {dict.contact.kicker}
            </p>
            <h1 className="mt-5 font-heading text-display-lg font-normal text-ink">{dict.contact.title}</h1>
            <p className="mt-6 max-w-2xl text-[1.02rem] leading-[1.9] text-ink-soft">{dict.contact.intro}</p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 font-ui text-[0.68rem] text-muted">
              {location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {location}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                {dict.contact.spamNote}
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-line bg-paper-2/40 p-6">
              <Seal className="h-9 w-9 text-burgundy/60" />
              <p className="mt-5 eyebrow">{dict.contact.emailLabel}</p>
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="mt-2 block break-all font-heading text-[1.3rem] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-burgundy"
                >
                  {email}
                </a>
              ) : (
                <p className="mt-2 text-[0.9rem] leading-[1.8] text-ink-soft">
                  {locale === "bn"
                    ? "প্রকাশ্য ইমেইল ঠিকানা এখনো যাচাই করা হয়নি। নিচের ফর্মে পাঠানো বার্তা সংগ্রহালয়ে সংরক্ষিত হয় এবং সম্পাদক তা পড়েন।"
                    : "A public email address has not yet been verified. Messages sent through the form below are stored in the archive and read by the editor."}
                </p>
              )}

              <div className="mt-6 border-t border-line pt-5">
                <p className="eyebrow">{dict.contact.socialLabel}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer me"
                      className="inline-flex items-center gap-2 border border-line px-3 py-2 font-ui text-[0.66rem] text-ink-soft transition-colors hover:border-ink hover:text-ink"
                    >
                      <SocialIcon platform={social.platform} className="h-3.5 w-3.5" />
                      {social.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                  {!socials.length ? (
                    <p className="font-ui text-[0.7rem] text-muted">{dict.about.verification}</p>
                  ) : null}
                </div>
              </div>

              <p className="mt-6 border-t border-line pt-5 font-ui text-[0.66rem] leading-relaxed text-muted">
                {dict.contact.responseNote}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-14 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
        <section className="lg:col-span-7">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <MessageSquare className="h-4 w-4 text-muted" strokeWidth={1.5} />
            <h2 className="font-heading text-[1.45rem] text-ink">
              {locale === "bn" ? "একটি বার্তা লিখুন" : "Write a message"}
            </h2>
          </div>
          <div className="mt-8">
            <ContactForm locale={locale} />
          </div>
          <div className="mt-8 flex items-start gap-3 border-t border-line pt-5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.4} />
            <p className="font-ui text-[0.7rem] leading-relaxed text-muted">
              {locale === "bn"
                ? "আপনার নাম ও ইমেইল শুধু উত্তর দেওয়ার জন্য ব্যবহৃত হয়; প্রকাশ্যে দেখানো হয় না। বার্তার বিষয় ও সম্পূর্ণ লেখা অ্যাডমিন ড্যাশবোর্ডে সংরক্ষিত থাকে।"
                : "Your name and email are used only to reply and are never shown publicly. The subject and full text of your message are stored in the admin dashboard."}
            </p>
          </div>
        </section>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="lg:sticky lg:top-28">
            <h2 className="eyebrow">{locale === "bn" ? "যেসব বিষয়ে লিখতে পারেন" : "What to write about"}</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {enquiries.map((item, index) => (
                <li key={item.en} className="py-5">
                  <div className="flex items-baseline gap-4">
                    <span className="font-ui text-[0.6rem] tracking-[0.12em] text-muted">
                      {locale === "bn" ? toBnDigits(String(index + 1).padStart(2, "0")) : String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-heading text-[1.05rem] text-ink">{locale === "bn" ? item.bn : item.en}</p>
                      <p className="mt-1 text-[0.85rem] leading-[1.75] text-ink-soft">
                        {locale === "bn" ? item.noteBn : item.noteEn}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-8 border border-line bg-paper-2/40 p-5">
              <p className="eyebrow">{dict.about.verification}</p>
              <p className="mt-3 text-[0.86rem] leading-[1.8] text-ink-soft">
                {locale === "bn"
                  ? "লেখকের জীবনী, প্রকাশনা বা ছবি সম্পর্কে যাচাইযোগ্য তথ্য থাকলে উৎসসহ পাঠান। যাচাই ছাড়া কোনো তথ্য প্রকাশ করা হবে না।"
                  : "If you hold verifiable information about the author's biography, publications or photographs, please include the source. Nothing is published without verification."}
              </p>
              <Link
                href={`/${locale}/about`}
                className="mt-5 inline-flex items-center gap-2 font-ui text-[0.64rem] uppercase tracking-[0.12em] text-ink-soft transition-colors hover:text-burgundy"
              >
                {dict.nav.about} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <JsonLd
        data={[
          breadcrumbSchema([
            { name: dict.nav.home, url: `/${locale}` },
            { name: dict.contact.title, url: `/${locale}/contact` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            name: dict.meta.contact,
            url: absoluteUrl(`/${locale}/contact`),
            description: dict.contact.intro,
          },
        ]}
      />
    </>
  );
}
