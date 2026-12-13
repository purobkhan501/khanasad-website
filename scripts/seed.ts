import { eq, inArray } from "drizzle-orm";
import type { drizzle } from "drizzle-orm/pglite";
import {
  articleTags,
  articleTranslations,
  articles,
  authorProfile,
  categories,
  galleryImages,
  siteSettings,
  socialLinks,
  tags,
  users,
} from "@/lib/db/schema";
import * as schema from "@/lib/db/schema";
import { FACEBOOK_URL } from "@/lib/constants";
import { hashPassword } from "@/lib/auth/password";
import { readingMinutes } from "@/lib/utils";

type SeedDb = ReturnType<typeof drizzle<typeof schema>>;

const categoriesSeed = [
  {
    slug: "probondho",
    nameBn: "প্রবন্ধ",
    nameEn: "Essays",
    descriptionBn: "সমালোচনা, তত্ত্ব ও দীর্ঘ ভাবনার লেখা।",
    descriptionEn: "Criticism, ideas and longer-form reflection.",
    sortOrder: 1,
  },
  {
    slug: "sahitya",
    nameBn: "সাহিত্য",
    nameEn: "Literature",
    descriptionBn: "গল্প, কবিতা ও সাহিত্য-বিষয়ক লেখা।",
    descriptionEn: "Fiction, poetry and writing on literature.",
    sortOrder: 2,
  },
  {
    slug: "samaj-o-sanskriti",
    nameBn: "সমাজ ও সংস্কৃতি",
    nameEn: "Society & Culture",
    descriptionBn: "সমাজ, সংস্কৃতি ও দৈনন্দিন জীবনের পাঠ।",
    descriptionEn: "Readings of society, culture and everyday life.",
    sortOrder: 3,
  },
  {
    slug: "rajniti-o-rashtrochinta",
    nameBn: "রাজনীতি ও রাষ্ট্রচিন্তা",
    nameEn: "Politics & Statecraft",
    descriptionBn: "রাষ্ট্র, ক্ষমতা, নাগরিকতা ও রাজনৈতিক তত্ত্ব।",
    descriptionEn: "The state, power, citizenship and political thought.",
    sortOrder: 4,
  },
  {
    slug: "itihash",
    nameBn: "ইতিহাস",
    nameEn: "History",
    descriptionBn: "অতীতের পাঠ, স্মৃতি ও ঐতিহাসিক প্রশ্ন।",
    descriptionEn: "Readings of the past, memory and historical questions.",
    sortOrder: 5,
  },
  {
    slug: "darshan-o-chintabhabna",
    nameBn: "দর্শন ও চিন্তাভাবনা",
    nameEn: "Philosophy & Thought",
    descriptionBn: "দর্শন, নীতিশাস্ত্র ও চিন্তার ইতিহাস।",
    descriptionEn: "Philosophy, ethics and the history of ideas.",
    sortOrder: 6,
  },
  {
    slug: "byaktigoto-bhabna",
    nameBn: "ব্যক্তিগত ভাবনা",
    nameEn: "Personal Reflections",
    descriptionBn: "ব্যক্তিগত অভিজ্ঞতা, স্মৃতি ও ভাবনার নোট।",
    descriptionEn: "Personal experience, memory and reflective notes.",
    sortOrder: 7,
  },
  {
    slug: "onnanno",
    nameBn: "অন্যান্য",
    nameEn: "Other",
    descriptionBn: "বিভিন্ন বিষয়ের ছোট নোট ও সংবাদ।",
    descriptionEn: "Short notes and news across subjects.",
    sortOrder: 8,
  },
  {
    slug: "sampadokiyo",
    nameBn: "সম্পাদকীয়",
    nameEn: "Editorial",
    descriptionBn: "সংগ্রহালয়ের নীতি, ঘোষণা ও সম্পাদকীয় নোট।",
    descriptionEn: "Archive policy, announcements and editorial notes.",
    sortOrder: 9,
  },
];

const launchBn = `
<p>প্রতিটি লেখকের জন্য একটি নিজস্ব ঠিকানা দরকার—এমন একটি জায়গা যেখানে তাঁর লেখা খবরের স্রোতে ভেসে না গিয়ে পাঠকের কাছে ধীরে ধীরে পৌঁছায়। এই ওয়েবসাইট সেই ঠিকানার কাজ করবে।</p>
<p>এখানে জমা হবে প্রবন্ধ, সাহিত্য, ইতিহাস, দর্শন ও ব্যক্তিগত ভাবনার লেখা। পাশাপাশি থাকবে প্রকাশিত বইয়ের তথ্য, আলোকচিত্রের সংগ্রহ এবং লেখালেখির পথে জমে থাকা ছোট ছোট নোট।</p>
<h2>শব্দের নিজস্ব পাঠকক্ষ</h2>
<p>ইন্টারনেট আমাদের পড়ার অভ্যাস বদলে দিয়েছে। একটি লেখা এখন কয়েক সেকেন্ডে হাজারো মানুষের কাছে পৌঁছাতে পারে, আবার কয়েক দিনের মধ্যে হারিয়েও যেতে পারে। এই দ্রুততার ভেতরে লেখকের নিজস্ব একটি জায়গা থাকা জরুরি—যেখানে লেখা সাজানো থাকে, খোঁজা যায়, আবার পড়া যায়।</p>
<p>এই সংগ্রহালয় তেমনই একটি পাঠকক্ষ। এটি কোনো সাময়িক প্রবাহ নয়; এটি একটি ধীরে বেড়ে ওঠা তাক, যেখানে প্রতিটি লেখা তার নিজের জায়গা খুঁজে নেবে।</p>
<blockquote>ভালো লেখা তাড়াহুড়ো করে পাঠক তৈরি করে না। সে পাঠককে আমন্ত্রণ জানায়, আর অপেক্ষা করে।</blockquote>
<h2>কী পাওয়া যাবে এখানে</h2>
<p>ওয়েবসাইটটির কেন্দ্রে থাকবে লেখা। বিষয় অনুসারে সাজানো প্রবন্ধের সংগ্রহ, নতুন লেখার তালিকা এবং একটি শান্ত, দীর্ঘ পাঠের পরিবেশ। সঙ্গে থাকবে বই ও প্রকাশনার নির্ভুল তালিকা—শিরোনাম, প্রকাশক, প্রকাশকাল ও প্রাপ্তির তথ্য।</p>
<ul>
<li><strong>লেখা:</strong> প্রবন্ধ, সাহিত্য ও ভাবনার সংকলন, বিষয়ভিত্তিক অনুসন্ধানের সুবিধা সহ।</li>
<li><strong>বই ও প্রকাশনা:</strong> যাচাই করা প্রকাশনার তথ্য, প্রচ্ছদ ও সংস্করণের বিবরণ।</li>
<li><strong>আলোকচিত্র:</strong> লেখকের অনুমোদিত ছবি, সাহিত্যিক আয়োজন ও প্রকাশনার মুহূর্ত।</li>
<li><strong>যোগাযোগ:</strong> পাঠক, সম্পাদক, অনুবাদক ও প্রকাশকের জন্য একটি সরল পথ।</li>
</ul>
<h2>ধীরে তৈরি একটি সংগ্রহ</h2>
<p>এই সংকলনের কাজ শুরু হয়েছে থেকেই একটি নীতি মেনে: যা যাচাই করা যায়নি, তা অনুমান করে লেখা হবে না। লেখকের জীবনী, প্রকাশনার তালিকা কিংবা ব্যক্তিগত ছবি—সবকিছু যোগ হবে নির্ভরযোগ্য উৎস ও অনুমোদনের ভিত্তিতে।</p>
<p>তাই প্রথম দিনেই সবকিছু পূর্ণ দেখাবে না। কিছু পাতা ইচ্ছাকৃতভাবে খালি থাকবে, কিছু তথ্যের পাশে থাকবে যাচাইয়ের অপেক্ষার নোট। এটি অসম্পূর্ণতা নয়; এটি সততার একটি রূপ।</p>
<h2>পাঠকের আমন্ত্রণ</h2>
<p>আপনি যদি এই লেখাগুলোর একজন পাঠক হন, তবে আপনার সময় দেওয়ার জন্যই ধন্যবাদ। আপনি যদি কোনো তথ্য জানেন, কোনো সংশোধন প্রয়োজন মনে করেন, অথবা লেখকের কোনো প্রকাশনা সম্পর্কে অবগত হন—আমাদের লিখুন। একটি সংগ্রহালয় কেবল লেখকের জন্য নয়; তাকে সম্পূর্ণ করে তার পাঠক।</p>
<p>এই পাঠকক্ষের দরজা খোলা। ভেতরে ঢুকে ধীরে পড়ুন।</p>
`;

const launchEn = `
<p>Every writer needs an address of their own—a place where their work does not vanish into the stream of news but reaches readers slowly, and stays. This website is intended to be that address.</p>
<p>Essays, literature, history, philosophy and personal reflection will gather here. Alongside them will sit records of published books, a photographic archive, and short notes accumulated along the writing life.</p>
<h2>A reading room for words</h2>
<p>The internet has changed how we read. An essay can reach thousands in seconds and disappear again in days. Within that speed, a writer needs a place of their own—where writing is arranged, can be searched, and can be read again.</p>
<p>This archive is that reading room. It is not a passing feed; it is a shelf that grows slowly, where each piece of writing finds its own place.</p>
<blockquote>Good writing does not manufacture readers in a hurry. It offers an invitation, and then waits.</blockquote>
<h2>What you will find here</h2>
<p>Writing is at the centre of this website: an archive arranged by subject, a record of new work, and a quiet environment for long reading. With it will come an accurate list of books and publications—titles, publishers, dates and availability.</p>
<ul>
<li><strong>Writings:</strong> essays, literature and reflections, with subject-based search.</li>
<li><strong>Books & publications:</strong> verified records, covers and edition details.</li>
<li><strong>Photographs:</strong> authorised portraits, literary events and publication moments.</li>
<li><strong>Contact:</strong> a simple route for readers, editors, translators and publishers.</li>
</ul>
<h2>An archive built slowly</h2>
<p>One principle has governed this archive from the beginning: what cannot be verified will not be invented. Biography, publication history and personal photographs will be added only from reliable sources and with approval.</p>
<p>So it will not look complete on the first day. Some pages will deliberately remain quiet; some details will carry a note saying they await verification. That is not incompleteness. It is a form of honesty.</p>
<h2>An invitation to readers</h2>
<p>If you are a reader of this work, thank you for your time. If you know a fact, see a correction, or know of a publication by the author, please write to us. An archive is not only for the writer; it is completed by its readers.</p>
<p>The door of this reading room is open. Come in, and read slowly.</p>
`;

const policyBn = `
<p>একটি ব্যক্তিগত সংগ্রহালয়ের সবচেয়ে বড় সম্পদ তার নির্ভরযোগ্যতা। একটি ভুল তারিখ, একটি অনুমানভিত্তিক বইয়ের নাম কিংবা একটি ভুল photographer credit সেই বিশ্বাস ভেঙে দিতে পারে, যা গড়ে তুলতে বছরের পর বছর লাগে।</p>
<p>এই পাতায় সেই নীতিগুলো লেখা থাকল, যেগুলো এই ওয়েবসাইটের প্রতিটি তথ্যের ক্ষেত্রে প্রযোজ্য।</p>
<h2>যাচাই ছাড়া কিছু নয়</h2>
<p>লেখকের জীবনী, শিক্ষা, পেশাগত জীবন, প্রকাশনা ও পুরস্কার—এসবের প্রতিটি তথ্য প্রকাশের আগে উৎস মিলিয়ে দেখা হবে। কোথাও কোনো তারিখ বা প্রতিষ্ঠানের নাম অনুমান করে বসানো হবে না। উৎস না পাওয়া গেলে তথ্যটি বাদ থাকবে, অথবা স্পষ্টভাবে “যাচাইয়ের অপেক্ষায়” বলে চিহ্নিত হবে।</p>
<h2>লেখা ও ছবির অনুমতি</h2>
<p>সোশ্যাল মিডিয়ায় প্রকাশিত লেখা মানেই তা যেকোনো জায়গায় পুনঃপ্রকাশের অনুমতি নয়। লেখকের লেখা, ছবি ও ব্যক্তিগত তথ্য এখানে যোগ হবে তাঁর অনুমোদনসহ। প্রতিটি বাহ্যিক লেখার সঙ্গে মূল প্রকাশের সূত্র ও তারিখ যুক্ত থাকবে, যদি তা যাচাই করা যায়।</p>
<h2>অনুবাদের নীতি</h2>
<p>বাংলা এই ওয়েবসাইটের প্রধান ভাষা। ইংরেজি সংস্করণ হবে লেখকের অনুমোদিত অনুবাদ। কোনো বাংলা লেখার স্বয়ংক্রিয় বা কৃত্রিম অনুবাদ প্রকাশ করা হবে না। অনুবাদ না থাকলে পাঠক তা জানতে পারবেন; লুকানো থাকবে না।</p>
<h2>সংশোধনের পথ</h2>
<p>তথ্যে ভুল থাকলে আমরা তা সংশোধন করব। সংশোধনের অনুরোধের সঙ্গে সম্ভব হলে উৎসের লিংক বা প্রামাণ্য তথ্য দেওয়ার অনুরোধ থাকল। নির্ভুলতা একদিনে অর্জিত হয় না; এটি একটি চলমান সম্পাদনা-প্রক্রিয়া।</p>
`;

const policyEn = `
<p>The greatest asset of a personal archive is its reliability. A wrong date, a speculative book title, or a misattributed photograph can break a trust that takes years to build.</p>
<p>This page sets out the principles that govern every record on this website.</p>
<h2>Nothing without verification</h2>
<p>Biography, education, professional life, publications and awards will each be checked against a source before publication. No date or institution will be inserted by guesswork. Where a source cannot be found, the detail will be left out or explicitly marked “awaiting verification.”</p>
<h2>Permission for writing and images</h2>
<p>Something published on social media is not thereby licensed for republication elsewhere. The author's writing, photographs and personal information will be added here with his approval. Where possible, each external piece will carry a link to its original publication and its date.</p>
<h2>A policy for translation</h2>
<p>Bangla is the primary language of this website. The English edition will consist of approved translations. No automatic or machine translation of a Bangla essay will be published here. Where a translation does not exist, readers will be told so plainly.</p>
<h2>The path to correction</h2>
<p>If a record is wrong, we will correct it. Requests for correction are best accompanied by a source or a document. Accuracy is not achieved in a day; it is an ongoing editorial process.</p>
`;

const photosBn = `
<p>আলোকচিত্র কেবল স্মৃতি নয়; এটি একটি সময়ের সাক্ষ্য। লেখকের ছবি, সাহিত্যিক আয়োজনের মুহূর্ত কিংবা একটি বইয়ের প্রচ্ছদের পাশে দাঁড়ানো মানুষের ভিড়—এসব ছবি একটি জীবনকথার অংশ।</p>
<p>এই গ্যালারি সেই জীবনকথার ছবি জমা করার জন্য নির্ধারিত। তবে ছবির ক্ষেত্রে কিছু বাড়তি দায়িত্ব থাকে, যা লেখার ক্ষেত্রে থাকে না।</p>
<h2>ছবি ব্যবহারের আগে</h2>
<p>যেকোনো আলোকচিত্র প্রকাশের আগে দেখা হয়: ছবিটি কার, কে তুলেছেন, কোন প্রসঙ্গে প্রকাশিত হয়েছিল এবং তা এই ওয়েবসাইটে ব্যবহারের অনুমতি আছে কি না। কোনো ব্যক্তির ছবি অনুমতি ছাড়া ব্যবহার করা হবে না।</p>
<p>সোশ্যাল মিডিয়া থেকে সংগৃহীত ছবির ক্ষেত্রে মূল পোস্টের সূত্র সংরক্ষণ করা হবে, যদি তা পাওয়া যায়। ছবির মৌলিক রূপ পরিবর্তন না করে কেবল ওয়েবের জন্য আকার ও গুণমান অপ্টিমাইজ করা হবে।</p>
<h2>খালি ফ্রেমের অর্থ</h2>
<p>এই গ্যালারির কয়েকটি ছবি এখন নমুনা হিসেবে রাখা হয়েছে। সেগুলো লেখকের ব্যক্তিগত ছবি নয়। প্রামাণিক ছবি পাওয়া গেলে নমুনাগুলো সরিয়ে দেওয়া হবে। একটি খালি ফ্রেম অনেক সময় ভুল ছবির চেয়ে বেশি সৎ।</p>
<h2>আপনার কাছে ছবি থাকলে</h2>
<p>লেখকের কোনো প্রকাশ্য আলোকচিত্র আপনার কাছে থাকলে, ছবিটির বিবরণ ও অনুমতি সম্পর্কে আমাদের লিখুন। আমরা ছবিটি যাচাই করে, প্রয়োজনে photographer-কে credit দিয়ে, সংগ্রহে যোগ করব।</p>
`;

const photosEn = `
<p>A photograph is not only a memory; it is a witness to a time. A portrait of a writer, a moment at a literary gathering, a crowd standing beside a new book—these images are part of a life story.</p>
<p>This gallery is intended to gather those images. But photographs carry responsibilities that writing does not.</p>
<h2>Before an image is used</h2>
<p>Before any photograph is published, we ask: whose image is it, who made it, in what context did it appear, and do we have permission to use it here? No person's photograph will be used without consent.</p>
<p>For images gathered from social media, the original post will be cited where it can be found. The image's essential appearance will not be altered; only size and quality will be optimised for the web.</p>
<h2>The meaning of an empty frame</h2>
<p>Some images in this gallery are currently placeholders. They are not personal photographs of the author. They will be removed when authentic images are supplied. An empty frame is often more honest than the wrong picture.</p>
<h2>If you have a photograph</h2>
<p>If you hold a public photograph of the author, write to us with its details and the permission that accompanies it. We will verify it, credit the photographer where appropriate, and add it to the archive.</p>
`;

const connectBn = `
<p>একটি লেখা লেখকের ঘরে জন্ম নিলেও সম্পূর্ণ হয় পাঠকের হাতে। পাঠক যদি না থাকেন, লেখা একটি নির্জন কাগজের টুকরো হয়েই থাকে।</p>
<p>এই ওয়েবসাইটে পাঠকের জন্য কয়েকটি পথ রাখা হয়েছে।</p>
<h2>চিঠি</h2>
<p>নতুন লেখা, প্রকাশনা ও সংগ্রহালয়ের গুরুত্বপূর্ণ সংযোজনের খবর মাঝে মাঝে পাঠানো হবে একটি সংক্ষিপ্ত চিঠিতে। এটি কোনো দৈনিক নিউজলেটার নয়; এটি একটি ধীর, নির্বাচিত বার্তা।</p>
<h2>মন্তব্য</h2>
<p>প্রতিটি লেখার নিচে মন্তব্য করার সুযোগ আছে। মন্তব্য প্রকাশের আগে সম্পাদক যাচাই করবেন। আলোচনা, প্রশ্ন ও সংশোধন—সবই স্বাগত। ব্যক্তিগত আক্রমণ বা বিজ্ঞাপন প্রকাশ করা হবে না।</p>
<h2>সরাসরি যোগাযোগ</h2>
<p>সাক্ষাৎকার, অনুবাদ, প্রকাশনা কিংবা ওয়েবসাইটের তথ্য সংশোধনের জন্য যোগাযোগের পাতা ব্যবহার করুন। প্রতিটি বার্তা পড়া হয়, যদিও উত্তর দিতে কয়েক দিন সময় লাগতে পারে।</p>
<p>এই সংগ্রহালয় ধীরে তৈরি হচ্ছে। আপনার আগ্রহ, প্রশ্ন ও সংশোধন এর সবচেয়ে বড় সম্বল।</p>
`;

const connectEn = `
<p>An essay may be born in the writer's room, but it is completed in a reader's hands. Without readers, writing remains a solitary piece of paper.</p>
<p>This website keeps several paths open for readers.</p>
<h2>Letters</h2>
<p>News of new essays, publications and important additions to the archive will be sent occasionally in a short letter. It is not a daily newsletter; it is a slow, selected message.</p>
<h2>Comments</h2>
<p>Every article offers space for comments. Comments are reviewed before publication. Discussion, questions and corrections are all welcome. Personal attacks and advertising will not be published.</p>
<h2>Direct contact</h2>
<p>For interviews, translations, publications, or corrections to this website, use the contact page. Every message is read, though a reply may take a few days.</p>
<p>This archive is being built slowly. Your interest, questions and corrections are its greatest resource.</p>
`;

const articlesSeed = [
  {
    slug: "ekti-pathokkhor-suchona",
    category: "sampadokiyo",
    featured: true,
    cover: "/images/gallery/desk.webp",
    coverAltBn: "কাগজের ওপর ঝুঁকে থাকা একটি ফাউন্টেন কলমের ক্লোজ-আপ",
    coverAltEn: "A close-up of a fountain pen resting on handwritten paper",
    coverCredit: "Placeholder photograph via Unsplash",
    coverCreditUrl: "https://unsplash.com",
    titleBn: "একটি পাঠকক্ষের সূচনা",
    titleEn: "The beginning of a reading room",
    subtitleBn: "লেখা, পাঠ ও একটি ধীর সংগ্রহের কথা",
    subtitleEn: "On writing, reading and an archive built slowly",
    excerptBn:
      "প্রতিটি লেখকের জন্য একটি নিজস্ব ঠিকানা দরকার—এমন একটি জায়গা যেখানে লেখা খবরের স্রোতে হারিয়ে না গিয়ে পাঠকের কাছে ধীরে পৌঁছায়।",
    excerptEn:
      "Every writer needs an address of their own—a place where writing reaches readers slowly, instead of vanishing into the stream.",
    contentBn: launchBn,
    contentEn: launchEn,
    bylineBn: "সম্পাদনা দপ্তর",
    bylineEn: "Editorial desk",
    tags: ["সংগ্রহালয়", "সূচনা", "পাঠ"],
    publishedAt: new Date("2026-12-12T09:00:00+06:00"),
  },
  {
    slug: "songroher-niti",
    category: "sampadokiyo",
    featured: false,
    cover: "/images/gallery/library.webp",
    coverAltBn: "উষ্ণ আলোয় পুরোনো বইয়ের তাকে ভরা গ্রন্থাগারের করিডোর",
    coverAltEn: "A library corridor lined with old books in warm light",
    coverCredit: "Placeholder photograph via Unsplash",
    coverCreditUrl: "https://unsplash.com",
    titleBn: "সংগ্রহের নীতি: যাচাই, অনুমতি, স্বচ্ছতা",
    titleEn: "An archive of trust: verification, permission, transparency",
    subtitleBn: "এই ওয়েবসাইট যে নীতিগুলো মেনে চলে",
    subtitleEn: "The principles this website follows",
    excerptBn:
      "একটি ব্যক্তিগত সংগ্রহালয়ের সবচেয়ে বড় সম্পদ তার নির্ভরযোগ্যতা। তাই যাচাই, অনুমতি ও সংশোধনের পথ এখানে স্পষ্ট করে লেখা।",
    excerptEn:
      "The greatest asset of a personal archive is its reliability. Verification, permission and correction are therefore set out openly.",
    contentBn: policyBn,
    contentEn: policyEn,
    bylineBn: "সম্পাদনা দপ্তর",
    bylineEn: "Editorial desk",
    tags: ["নীতি", "যাচাই", "স্বচ্ছতা"],
    publishedAt: new Date("2026-12-10T10:00:00+06:00"),
  },
  {
    slug: "alokchitro-sriti-onumoti",
    category: "sampadokiyo",
    featured: false,
    cover: "/images/gallery/old-dhaka.webp",
    coverAltBn: "পুরোনো ঢাকার লালবাগের একটি ঐতিহাসিক ভবনের সম্মুখভাগ",
    coverAltEn: "The facade of a historic building on Lalbagh Road, Old Dhaka",
    coverCredit: "Photo: Tanvir Rahat / Wikimedia Commons / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Old_Building,_235_Lalbagh_road,_Dhaka,_Bangladesh.jpg",
    titleBn: "আলোকচিত্র, স্মৃতি ও অনুমতি",
    titleEn: "Photographs, memory and permission",
    subtitleBn: "গ্যালারি গড়ার আগে যে প্রশ্নগুলো জরুরি",
    subtitleEn: "The questions that come before a gallery",
    excerptBn:
      "আলোকচিত্র কেবল স্মৃতি নয়; এটি একটি সময়ের সাক্ষ্য। তাই ছবি প্রকাশের আগে অনুমতি ও প্রসঙ্গ যাচাই করা জরুরি।",
    excerptEn:
      "A photograph is a witness to a time, not merely a memory. Permission and context must be checked before publication.",
    contentBn: photosBn,
    contentEn: photosEn,
    bylineBn: "সম্পাদনা দপ্তর",
    bylineEn: "Editorial desk",
    tags: ["আলোকচিত্র", "অনুমতি", "স্মৃতি"],
    publishedAt: new Date("2026-12-08T11:00:00+06:00"),
  },
  {
    slug: "pathoker-songe-songjog",
    category: "onnanno",
    featured: false,
    cover: "/images/gallery/monsoon.webp",
    coverAltBn: "বৃষ্টির পানি ঝরছে একটি জানালার কাচে, পেছনে সবুজ পাতার অস্পষ্টতা",
    coverAltEn: "Rain running down a window with blurred green leaves behind",
    coverCredit: "Photo: John Fowler / Wikimedia Commons / CC BY 2.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Monsoon_brings_rain_to_my_window_(7527672284).jpg",
    titleBn: "পাঠকের সঙ্গে একটি সংযোগ",
    titleEn: "A connection with readers",
    subtitleBn: "চিঠি, মন্তব্য ও সরাসরি বার্তার পথ",
    subtitleEn: "Letters, comments and a direct line",
    excerptBn:
      "একটি লেখা লেখকের ঘরে জন্ম নিলেও সম্পূর্ণ হয় পাঠকের হাতে। এই সংগ্রহালয়ে পাঠকের জন্য কয়েকটি পথ খোলা রাখা হয়েছে।",
    excerptEn:
      "An essay is born in the writer's room but completed in a reader's hands. This archive keeps several paths open for readers.",
    contentBn: connectBn,
    contentEn: connectEn,
    bylineBn: "সম্পাদনা দপ্তর",
    bylineEn: "Editorial desk",
    tags: ["পাঠক", "যোগাযোগ"],
    publishedAt: new Date("2026-12-05T09:30:00+06:00"),
  },
];

const tagMeta: Record<string, { slug: string; en: string }> = {
  সংগ্রহালয়: { slug: "songrohaloy", en: "Archive" },
  সূচনা: { slug: "suchona", en: "Beginnings" },
  পাঠ: { slug: "path", en: "Reading" },
  নীতি: { slug: "niti", en: "Policy" },
  যাচাই: { slug: "jachai", en: "Verification" },
  স্বচ্ছতা: { slug: "swachchhota", en: "Transparency" },
  আলোকচিত্র: { slug: "alokchitro", en: "Photography" },
  অনুমতি: { slug: "onumoti", en: "Permission" },
  স্মৃতি: { slug: "smriti", en: "Memory" },
  পাঠক: { slug: "pathok", en: "Readers" },
  যোগাযোগ: { slug: "jogajog", en: "Contact" },
};

const gallerySeed = [
  {
    src: "/images/gallery/desk.webp",
    altBn: "কাগজের ওপর ঝুঁকে থাকা একটি ফাউন্টেন কলমের ক্লোজ-আপ",
    altEn: "A close-up of a fountain pen resting on handwritten paper",
    captionBn: "নমুনা চিত্র — লেখার টেবিল",
    captionEn: "Placeholder image — the writing desk",
    credit: "Placeholder photograph via Unsplash",
    creditUrl: "https://unsplash.com",
    category: "PERSONAL" as const,
    sortOrder: 1,
    width: 1400,
    height: 1050,
  },
  {
    src: "/images/gallery/library.webp",
    altBn: "উষ্ণ আলোয় পুরোনো বইয়ের তাকে ভরা গ্রন্থাগারের করিডোর",
    altEn: "A library corridor lined with old books in warm light",
    captionBn: "নমুনা চিত্র — গ্রন্থাগারের করিডোর",
    captionEn: "Placeholder image — a library corridor",
    credit: "Placeholder photograph via Unsplash",
    creditUrl: "https://unsplash.com",
    category: "PUBLICATIONS" as const,
    sortOrder: 2,
    width: 1280,
    height: 1707,
  },
  {
    src: "/images/gallery/monsoon.webp",
    altBn: "বৃষ্টির পানি ঝরছে একটি জানালার কাচে, পেছনে সবুজ পাতার অস্পষ্টতা",
    altEn: "Rain running down a window with blurred green leaves behind",
    captionBn: "নমুনা চিত্র — বর্ষার জানালা",
    captionEn: "Placeholder image — a monsoon window",
    credit: "Photo: John Fowler / Wikimedia Commons / CC BY 2.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Monsoon_brings_rain_to_my_window_(7527672284).jpg",
    category: "PERSONAL" as const,
    sortOrder: 3,
    width: 1349,
    height: 900,
  },
  {
    src: "/images/gallery/river.webp",
    altBn: "পদ্মা নদীতে পালতোলা নৌকা, পটভূমিতে নদীর চর",
    altEn: "A sailing boat on the Padma River with a char in the distance",
    captionBn: "নমুনা চিত্র — পদ্মা নদী",
    captionEn: "Placeholder image — the Padma River",
    credit: "Photo: joiseyshowaa / Wikimedia Commons / CC BY-SA 2.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Boat_Sailing_up_Padma_River_Bangladesh.jpg",
    category: "PERSONAL" as const,
    sortOrder: 4,
    width: 1280,
    height: 960,
  },
  {
    src: "/images/gallery/open-book.webp",
    altBn: "গ্রন্থাগারের তাকের সামনে খোলা একটি বই",
    altEn: "An open book in front of a library shelf",
    captionBn: "নমুনা চিত্র — খোলা বই",
    captionEn: "Placeholder image — an open book",
    credit: "Photo: Shixart1985 / Wikimedia Commons / CC BY 2.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:An_open_book_is_placed_in_front_of_a_library_shelf.jpg",
    category: "PUBLICATIONS" as const,
    sortOrder: 5,
    width: 1280,
    height: 854,
  },
  {
    src: "/images/gallery/arches.webp",
    altBn: "সাদা দেয়ালে একের পর এক খিলানের সারি",
    altEn: "A series of white arches receding into light",
    captionBn: "নমুনা চিত্র — আলোর খিলান",
    captionEn: "Placeholder image — arches of light",
    credit: "Placeholder photograph via Unsplash",
    creditUrl: "https://unsplash.com",
    category: "EVENTS" as const,
    sortOrder: 6,
    width: 1200,
    height: 1600,
  },
  {
    src: "/images/gallery/old-dhaka.webp",
    altBn: "পুরোনো ঢাকার লালবাগের একটি ঐতিহাসিক ভবনের সম্মুখভাগ",
    altEn: "The facade of a historic building on Lalbagh Road, Old Dhaka",
    captionBn: "নমুনা চিত্র — পুরোনো ঢাকার ভবন",
    captionEn: "Placeholder image — a building in Old Dhaka",
    credit: "Photo: Tanvir Rahat / Wikimedia Commons / CC BY-SA 4.0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Old_Building,_235_Lalbagh_road,_Dhaka,_Bangladesh.jpg",
    category: "EVENTS" as const,
    sortOrder: 7,
    width: 1200,
    height: 1600,
  },
];

export async function seed(db: SeedDb) {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "editor@asad.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "AsadArchive!2026";
  const adminName = process.env.ADMIN_NAME ?? "Site Editor";

  const existingAdmins = await db.select({ id: users.id }).from(users).limit(1);
  if (existingAdmins.length === 0) {
    await db.insert(users).values({
      name: adminName,
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: "ADMIN",
    });
  }

  await db
    .insert(siteSettings)
    .values({
      id: "main",
      siteNameBn: "আজিজুর রহমান খান আসাদ",
      siteNameEn: "Azizur Rahman Khan Asad",
      taglineBn: "লেখক · প্রবন্ধকার · চিন্তক",
      taglineEn: "Writer · Essayist · Thinker",
      heroIntroBn:
        "প্রবন্ধ, সাহিত্য ও চিন্তার একটি স্বতন্ত্র পাঠকক্ষ। এই সংগ্রহে ধীরে ধীরে যুক্ত হচ্ছে লেখকের যাচাইকৃত লেখা, প্রকাশনার তথ্য ও পাঠ-অভিজ্ঞতার নোট।",
      heroIntroEn:
        "An independent reading room for essays, literature and thought. This archive is gradually being built with verified writing, publication records and notes on reading.",
      statementBn:
        "লেখা সেই জায়গা যেখানে সময় থেমে থাকে না; বরং পাঠকের কাছে আবার নতুন করে শুরু হয়।",
      statementEn: "Writing is not where time comes to rest; it begins again, anew, in the reader.",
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
    })
    .onConflictDoNothing();

  await db
    .insert(authorProfile)
    .values({
      id: "main",
      nameBn: "আজিজুর রহমান খান আসাদ",
      nameEn: "Azizur Rahman Khan Asad",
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
      portraitImage: null,
      portraitCaptionBn: "প্রামাণিক প্রতিকৃতি সংযোজনের অপেক্ষায়",
      portraitCaptionEn: "Awaiting a verified portrait",
      email: null,
      locationBn: "বাংলাদেশ",
      locationEn: "Bangladesh",
    })
    .onConflictDoNothing();

  for (const category of categoriesSeed) {
    await db.insert(categories).values(category).onConflictDoNothing();
  }

  const existingGallery = await db.select({ src: galleryImages.src }).from(galleryImages);
  const gallerySources = new Set(existingGallery.map((g) => g.src));
  for (const image of gallerySeed) {
    if (!gallerySources.has(image.src)) {
      await db.insert(galleryImages).values({
        ...image,
        isPlaceholder: true,
      });
    }
  }

  const existingSocial = await db.select({ url: socialLinks.url }).from(socialLinks);
  if (!existingSocial.some((s) => s.url === FACEBOOK_URL)) {
    await db.insert(socialLinks).values({
      platform: "facebook",
      label: "Facebook",
      url: FACEBOOK_URL,
      visible: true,
      sortOrder: 1,
    });
  }

  const categoryRows = await db.select({ id: categories.id, slug: categories.slug }).from(categories);
  const categoryMap = new Map(categoryRows.map((c) => [c.slug, c.id]));

  for (const item of articlesSeed) {
    const existing = await db.select({ id: articles.id }).from(articles).where(eq(articles.slug, item.slug)).limit(1);
    if (existing[0]) continue;

    const categoryId = categoryMap.get(item.category) ?? null;
    const [inserted] = await db
      .insert(articles)
      .values({
        slug: item.slug,
        categoryId,
        coverImage: item.cover,
        coverAltBn: item.coverAltBn,
        coverAltEn: item.coverAltEn,
        coverCredit: item.coverCredit,
        coverCreditUrl: item.coverCreditUrl,
        status: "PUBLISHED",
        featured: item.featured,
        allowComments: true,
        isPlaceholder: false,
        publishedAt: item.publishedAt,
      })
      .returning({ id: articles.id });

    await db.insert(articleTranslations).values([
      {
        articleId: inserted.id,
        locale: "bn",
        title: item.titleBn,
        subtitle: item.subtitleBn,
        excerpt: item.excerptBn,
        content: item.contentBn,
        byline: item.bylineBn,
        seoTitle: item.titleBn,
        seoDescription: item.excerptBn,
        readingMinutes: readingMinutes(item.contentBn, "bn"),
        published: true,
      },
      {
        articleId: inserted.id,
        locale: "en",
        title: item.titleEn,
        subtitle: item.subtitleEn,
        excerpt: item.excerptEn,
        content: item.contentEn,
        byline: item.bylineEn,
        seoTitle: item.titleEn,
        seoDescription: item.excerptEn,
        readingMinutes: readingMinutes(item.contentEn, "en"),
        published: true,
      },
    ]);

    for (const tagName of item.tags) {
      const meta = tagMeta[tagName] ?? {
        slug: `tag-${Buffer.from(tagName).toString("hex").slice(0, 12)}`,
        en: tagName,
      };
      let tagRow = await db.select({ id: tags.id }).from(tags).where(eq(tags.slug, meta.slug)).limit(1);
      if (!tagRow[0]) {
        const [created] = await db
          .insert(tags)
          .values({ slug: meta.slug, nameBn: tagName, nameEn: meta.en })
          .returning({ id: tags.id });
        tagRow = [{ id: created.id }];
      }
      await db.insert(articleTags).values({ articleId: inserted.id, tagId: tagRow[0].id }).onConflictDoNothing();
    }
  }

  // Ensure any categories created above remain referenced by name in queries.
  const check = await db.select({ id: categories.id }).from(categories).where(inArray(categories.slug, ["sampadokiyo"]));
  if (check.length === 0) throw new Error("Seed failed: editorial category missing");
}
