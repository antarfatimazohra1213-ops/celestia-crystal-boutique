import { ar, en } from "@/lib/dict";
import { bannerTarget } from "@/components/banners/banner-utils";

/* Every editable homepage field, stored as bilingual site-content rows. Blank values keep the original wording. */
export type HomeField = { key: string; label: string; labelAr: string; en: string; ar: string; long?: boolean; link?: boolean };
export type HomeGroup = { id: string; title: string; titleAr: string; fields: ReadonlyArray<HomeField> };

const f = (key: string, label: string, labelAr: string, enV: string, arV: string, long = false): HomeField => ({ key, label, labelAr, en: enV, ar: arV, long });
const link = (key: string, label: string, labelAr: string, href: string): HomeField => ({ key, label, labelAr, en: href, ar: href, link: true });

export const HOME_GROUPS: ReadonlyArray<HomeGroup> = [
  { id: "hero", title: "Top of the homepage", titleAr: "أعلى الصفحة الرئيسية", fields: [
    f("hero.badge", "Badge", "الشارة", en.hero.badge, ar.hero.badge),
    f("hero.title", "Headline", "العنوان الرئيسي", en.hero.title, ar.hero.title),
    f("hero.body", "Introduction", "المقدمة", en.hero.body, ar.hero.body, true),
    f("hero.shop", "Main button text", "نص الزر الرئيسي", en.hero.shop, ar.hero.shop),
    link("hero.shopLink", "Main button link", "رابط الزر الرئيسي", "/games?popular=1"),
    f("hero.browse", "Second button text", "نص الزر الثاني", en.hero.browse, ar.hero.browse),
    link("hero.browseLink", "Second button link", "رابط الزر الثاني", "/games"),
    f("hero.chip1", "First highlight", "الميزة الأولى", en.hero.chip1, ar.hero.chip1),
    f("hero.chip2", "Second highlight", "الميزة الثانية", en.hero.chip2, ar.hero.chip2),
  ] },
  { id: "featured", title: "Featured games", titleAr: "الألعاب المميزة", fields: [
    f("home.featuredTitle", "Title", "العنوان", en.home.featuredTitle, ar.home.featuredTitle),
    f("home.featuredSub", "Subtitle", "العنوان الفرعي", en.home.featuredSub, ar.home.featuredSub),
  ] },
  { id: "popular", title: "Popular games", titleAr: "الألعاب الشائعة", fields: [
    f("home.popularTitle", "Title", "العنوان", en.home.popularTitle, ar.home.popularTitle),
    f("home.popularSub", "Subtitle", "العنوان الفرعي", en.home.popularSub, ar.home.popularSub),
    f("home.popularBadge", "Card badge", "شارة البطاقة", en.home.popularBadge, ar.home.popularBadge),
  ] },
  { id: "offers", title: "Offers", titleAr: "العروض", fields: [
    f("home.offersTitle", "Title", "العنوان", en.home.offersTitle, ar.home.offersTitle),
    f("home.offersSub", "Subtitle", "العنوان الفرعي", en.home.offersSub, ar.home.offersSub),
  ] },
  { id: "reviews", title: "Customer reviews", titleAr: "آراء العملاء", fields: [
    f("home.reviewsTitle", "Title", "العنوان", en.home.reviewsTitle, ar.home.reviewsTitle),
    f("home.reviewsSub", "Subtitle", "العنوان الفرعي", en.home.reviewsSub, ar.home.reviewsSub),
  ] },
  { id: "categories", title: "Categories", titleAr: "الفئات", fields: [
    f("home.categoriesTitle", "Title", "العنوان", en.home.categoriesTitle, ar.home.categoriesTitle),
    f("home.categoriesSub", "Subtitle", "العنوان الفرعي", en.home.categoriesSub, ar.home.categoriesSub),
  ] },
  { id: "faq", title: "FAQ", titleAr: "الأسئلة الشائعة", fields: [
    f("home.faqTitle", "Title", "العنوان", en.home.faqTitle, ar.home.faqTitle),
  ] },
  { id: "statement", title: "Statement & social links", titleAr: "رسالة المتجر وروابط التواصل", fields: [
    f("home.statement", "Store statement", "رسالة المتجر", en.home.statement, ar.home.statement, true),
    f("home.benefit1", "Benefit 1", "الميزة 1", en.home.benefit1, ar.home.benefit1),
    f("home.benefit1d", "Benefit 1 detail", "تفاصيل الميزة 1", en.home.benefit1d, ar.home.benefit1d, true),
    f("home.benefit2", "Benefit 2", "الميزة 2", en.home.benefit2, ar.home.benefit2),
    f("home.benefit2d", "Benefit 2 detail", "تفاصيل الميزة 2", en.home.benefit2d, ar.home.benefit2d, true),
    f("home.benefit3", "Benefit 3", "الميزة 3", en.home.benefit3, ar.home.benefit3),
    f("home.benefit3d", "Benefit 3 detail", "تفاصيل الميزة 3", en.home.benefit3d, ar.home.benefit3d, true),
    f("home.socialTitle", "Social title", "عنوان التواصل", en.home.socialTitle, ar.home.socialTitle),
    f("home.socialSub", "Social subtitle", "العنوان الفرعي للتواصل", en.home.socialSub, ar.home.socialSub),
  ] },
];

/* Sections below the top area, in their original order; the admin can reorder them. */
export const HOME_SECTION_IDS = ["featured", "popular", "offers", "reviews", "categories", "faq", "statement"] as const;
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];
export const SECTION_ORDER_KEY = "layout.order";

export function resolveSectionOrder(saved: string | undefined): Array<HomeSectionId> {
  const known = new Set<string>(HOME_SECTION_IDS);
  const seen = new Set<string>();
  const order: Array<HomeSectionId> = [];
  for (const raw of (saved ?? "").split(",")) {
    const id = raw.trim();
    if (known.has(id) && !seen.has(id)) { seen.add(id); order.push(id as HomeSectionId); }
  }
  for (const id of HOME_SECTION_IDS) { if (!seen.has(id)) { order.push(id); } }
  return order;
}

/* A saved button link is used only when it is a safe in-site path or https address. */
export function resolveHomeLink(saved: string | undefined, fallback: string): string {
  const v = saved?.trim() ?? "";
  return v !== "" && bannerTarget(v) !== null ? v : fallback;
}
