import type { SiteSettings, AuthorProfile } from "@/lib/db/schema";

export const SITE_NAME_BN = "আজিজুর রহমান খান আসাদ";
export const SITE_NAME_EN = "Azizur Rahman Khan Asad";

export const FACEBOOK_URL = "https://www.facebook.com/share/1DxtwQCPTr/";

export const GALLERY_CATEGORIES = ["PORTRAIT", "EVENTS", "PUBLICATIONS", "PERSONAL"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, { bn: string; en: string }> = {
  PORTRAIT: { bn: "প্রতিকৃতি", en: "Portraits" },
  EVENTS: { bn: "সাহিত্যিক আয়োজন", en: "Literary events" },
  PUBLICATIONS: { bn: "প্রকাশনা", en: "Publications" },
  PERSONAL: { bn: "ব্যক্তিগত মুহূর্ত", en: "Personal moments" },
};

export const ARTICLE_IMAGE_FALLBACK = "/images/paper.webp";

export const DEFAULT_SETTINGS: SiteSettings = {
  id: "main",
  siteNameBn: SITE_NAME_BN,
  siteNameEn: SITE_NAME_EN,
  taglineBn: "লেখক · প্রবন্ধকার · চিন্তক",
  taglineEn: "Writer · Essayist · Thinker",
  heroIntroBn:
    "প্রবন্ধ, সাহিত্য ও চিন্তার একটি স্বতন্ত্র পাঠকক্ষ। এই সংগ্রহে ধীরে ধীরে যুক্ত হচ্ছে লেখকের যাচাইকৃত লেখা, প্রকাশনার তথ্য ও পাঠ-অভিজ্ঞতার নোট।",
  heroIntroEn:
    "An independent reading room for essays, literature and thought. This archive is gradually being built with verified writing, publication records and notes on reading.",
  statementBn:
    "লেখা সেই জায়গা যেখানে সময় থেমে থাকে না; বরং পাঠকের কাছে আবার নতুন করে শুরু হয়।",
  statementEn:
    "Writing is not where time comes to rest; it begins again, anew, in the reader.",
  statementAttributionBn: "— এই সংগ্রহালয়ের ভূমিকা",
  statementAttributionEn: "— A note from this archive",
  archiveNoticeBn: "সংগ্রহালয় প্রস্তুত হচ্ছে · যাচাইকৃত লেখা ও আলোকচিত্র শীঘ্রই",
  archiveNoticeEn: "The archive is being prepared · Verified writing and photographs coming soon",
  showArchiveNotice: true,
  newsletterTitleBn: "নতুন লেখার খবর",
  newsletterTitleEn: "News of new writing",
  newsletterTextBn:
    "মাঝে মাঝে একটি চিঠি—নতুন প্রবন্ধ, প্রকাশনা ও সংগ্রহালয়ের গুরুত্বপূর্ণ সংযোজন নিয়ে।",
  newsletterTextEn:
    "An occasional letter with new essays, publications and important additions to the archive.",
  footerNoteBn:
    "আজিজুর রহমান খান আসাদের লেখা, প্রকাশনা ও চিন্তার একটি স্বতন্ত্র ডিজিটাল সংগ্রহ।",
  footerNoteEn:
    "An independent digital archive of the writing, publications and thought of Azizur Rahman Khan Asad.",
  contactEmail: null,
  seoTitleBn: "আজিজুর রহমান খান আসাদ — লেখক, প্রবন্ধকার, চিন্তক",
  seoTitleEn: "Azizur Rahman Khan Asad — Writer, Essayist, Thinker",
  seoDescriptionBn:
    "আজিজুর রহমান খান আসাদের অফিসিয়াল ওয়েবসাইট—প্রবন্ধ, সাহিত্য, প্রকাশনা ও চিন্তার একটি স্বতন্ত্র সংগ্রহ।",
  seoDescriptionEn:
    "The official website of Azizur Rahman Khan Asad—an independent archive of essays, literature, publications and thought.",
  ogImage: "/images/og-default.png",
  showNewsletter: true,
  updatedAt: new Date(),
};

export const DEFAULT_PROFILE: AuthorProfile = {
  id: "main",
  nameBn: SITE_NAME_BN,
  nameEn: SITE_NAME_EN,
  identityBn: "লেখক · প্রবন্ধকার · চিন্তক",
  identityEn: "Writer · Essayist · Thinker",
  introBn:
    "আজিজুর রহমান খান আসাদ একজন বাংলাদেশি লেখক, প্রবন্ধকার ও চিন্তক। তাঁর লেখালেখির পরিসরে রয়েছে প্রবন্ধ, সাহিত্য, সমাজ ও সংস্কৃতি, ইতিহাস এবং দর্শন।",
  introEn:
    "Azizur Rahman Khan Asad is a Bangladeshi writer, essayist and thinker. His writing ranges across essays, literature, society and culture, history and philosophy.",
  bioBn:
    "এই ওয়েবসাইটটি তাঁর লেখা ও প্রকাশনার একটি যাচাইকৃত, সম্পাদিত সংগ্রহ। ব্যক্তিজীবন, শিক্ষা ও পেশাগত পথের বিস্তারিত তথ্য যাচাইয়ের পর এখানে যুক্ত হবে।",
  bioEn:
    "This website is a verified, edited archive of his writing and publications. Detailed information about his life, education and professional path will be added after verification.",
  journeyBn: null,
  journeyEn: null,
  philosophyBn: null,
  philosophyEn: null,
  backgroundBn: null,
  backgroundEn: null,
  publicationsBn: null,
  publicationsEn: null,
  portraitImage: null,
  portraitCaptionBn: "প্রামাণিক প্রতিকৃতি সংযোজনের অপেক্ষায়",
  portraitCaptionEn: "Awaiting a verified portrait",
  email: null,
  locationBn: "বাংলাদেশ",
  locationEn: "Bangladesh",
  updatedAt: new Date(),
};
