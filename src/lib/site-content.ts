import { PUBLIC_LOCALES, type PublicLocale } from "@/i18n/config";

export type FocalPoint = "top" | "center" | "bottom";

export interface MainPageLocalizedFields {
  title: string;
  subtitle: string;
  cta_label: string;
  seo_title: string;
  seo_description: string;
}

export interface MainPageContent extends MainPageLocalizedFields {
  cta_href: string;
  bg_image_url: string;
  bg_image_path: string | null;
  bg_focal_point: FocalPoint;
  overlay_opacity: number;
  translations: Record<PublicLocale, MainPageLocalizedFields>;
}

export interface AboutPageLocalizedFields {
  heading: string;
  bio: string;
  cta_label: string;
  seo_title: string;
  seo_description: string;
}

export interface AboutPageContent extends AboutPageLocalizedFields {
  cta_href: string;
  portrait_url: string | null;
  portrait_path: string | null;
  bg_image_url: string | null;
  bg_image_path: string | null;
  overlay_opacity: number;
  translations: Record<PublicLocale, AboutPageLocalizedFields>;
}

export const ALLOWED_CTA_ROUTES = [
  { href: "/about", label: "About Me (/about)" },
  { href: "/services", label: "My Services (/services)" },
  { href: "/portfolio", label: "My Works (/portfolio)" },
  { href: "/contacts", label: "Contacts (/contacts)" },
] as const;

const DEFAULT_MAIN_TRANSLATIONS: Record<PublicLocale, MainPageLocalizedFields> =
  {
    en: {
      title: "Liudmyla Romashchenko",
      subtitle: "Painter. Artist. Designer.",
      cta_label: "GET TO KNOW",
      seo_title: "",
      seo_description: "",
    },
    uk: {
      title: "Людмила Ромащенко",
      subtitle: "Художниця. Мисткиня. Дизайнерка.",
      cta_label: "ПОЗНАЙОМИТИСЬ",
      seo_title: "",
      seo_description: "",
    },
    pl: {
      title: "Ludmyła Romaszczenko",
      subtitle: "Malarka. Artystka. Projektantka.",
      cta_label: "POZNAJ MNIE",
      seo_title: "",
      seo_description: "",
    },
    ru: {
      title: "Людмила Ромащенко",
      subtitle: "Художник. Живописец. Дизайнер.",
      cta_label: "ПОЗНАКОМИТЬСЯ",
      seo_title: "",
      seo_description: "",
    },
  };

const DEFAULT_ABOUT_TRANSLATIONS: Record<
  PublicLocale,
  AboutPageLocalizedFields
> = {
  en: {
    heading: "Shortly about me",
    bio: "Good morning, everyone. My name is Liudmyla Romashchenko, and I am Ukrainian. I am a painter. My artistic talent was noticed by my father, with whom I had a very close relationship. Thanks to him, I completed an art school. Initially, I painted on the occasions of celebrations for my friends...\n\nAs a result, my paintings, along with their owners, ended up in the United States, Canada, France, England, Italy, Russia, Moldova, Ukraine, and now there are many in Poland. I have participated in numerous exhibitions, illustrated children's books, and collaborated with international authors.",
    cta_label: "MY SERVICES",
    seo_title: "",
    seo_description: "",
  },
  uk: {
    heading: "Коротко про мене",
    bio: "Доброго дня всім. Мене звати Людмила Ромащенко, я українка і художниця. Мій художній талант помітив мій батько, з яким у мене були дуже теплі й близькі стосунки. Завдяки йому я закінчила художню школу. Спочатку я писала картини до свят для своїх друзів...\n\nУ результаті мої картини разом зі своїми власниками опинилися у США, Канаді, Франції, Англії, Італії, Молдові, Україні, а тепер їх чимало і в Польщі. Я брала участь у численних виставках, ілюструвала дитячі книжки та співпрацювала з міжнародними авторами.",
    cta_label: "МОЇ ПОСЛУГИ",
    seo_title: "",
    seo_description: "",
  },
  pl: {
    heading: "Krótko o mnie",
    bio: "Dzień dobry wszystkim. Nazywam się Ludmyła Romaszczenko, jestem Ukrainką i malarką. Mój talent artystyczny zauważył mój ojciec, z którym łączyła mnie bardzo bliska więź. Dzięki niemu ukończyłam szkołę plastyczną. Na początku malowałam obrazy z okazji uroczystości dla moich przyjaciół...\n\nW rezultacie moje obrazy wraz ze swoimi właścicielami trafiły do Stanów Zjednoczonych, Kanady, Francji, Anglii, Włoch, Mołdawii, Ukrainy, a teraz wiele z nich znajduje się w Polsce. Brałam udział w licznych wystawach, ilustrowałam książki dla dzieci i współpracowałam z międzynarodowymi autorami.",
    cta_label: "MOJE USŁUGI",
    seo_title: "",
    seo_description: "",
  },
  ru: {
    heading: "Коротко обо мне",
    bio: "Доброе утро всем. Меня зовут Людмила Ромащенко, я украинка и художница. Мой художественный талант заметил мой отец, с которым у меня были очень близкие отношения. Благодаря ему я окончила художественную школу. Сначала я писала картины к праздникам для своих друзей...\n\nВ результате мои картины вместе со своими владельцами оказались в США, Канаде, Франции, Англии, Италии, Молдове, Украине, а теперь многие из них находятся в Польше. Я участвовала в многочисленных выставках, иллюстрировала детские книги и сотрудничала с международными авторами.",
    cta_label: "МОИ УСЛУГИ",
    seo_title: "",
    seo_description: "",
  },
};

export const DEFAULT_MAIN_PAGE_CONTENT: MainPageContent = {
  ...DEFAULT_MAIN_TRANSLATIONS.en,
  cta_href: "/about",
  bg_image_url:
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=2000&auto=format&fit=crop",
  bg_image_path: null,
  bg_focal_point: "center",
  overlay_opacity: 40,
  translations: {
    en: { ...DEFAULT_MAIN_TRANSLATIONS.en },
    uk: { ...DEFAULT_MAIN_TRANSLATIONS.uk },
    pl: { ...DEFAULT_MAIN_TRANSLATIONS.pl },
    ru: { ...DEFAULT_MAIN_TRANSLATIONS.ru },
  },
};

export const DEFAULT_ABOUT_PAGE_CONTENT: AboutPageContent = {
  ...DEFAULT_ABOUT_TRANSLATIONS.en,
  cta_href: "/services",
  portrait_url: null,
  portrait_path: null,
  bg_image_url: null,
  bg_image_path: null,
  overlay_opacity: 75,
  translations: {
    en: { ...DEFAULT_ABOUT_TRANSLATIONS.en },
    uk: { ...DEFAULT_ABOUT_TRANSLATIONS.uk },
    pl: { ...DEFAULT_ABOUT_TRANSLATIONS.pl },
    ru: { ...DEFAULT_ABOUT_TRANSLATIONS.ru },
  },
};

function sanitizeMainFields(
  raw: unknown,
  fallback: MainPageLocalizedFields,
): MainPageLocalizedFields {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const pick = (key: keyof MainPageLocalizedFields) =>
    typeof obj[key] === "string" && (obj[key] as string).trim()
      ? (obj[key] as string).trim()
      : fallback[key];

  return {
    title: pick("title"),
    subtitle: pick("subtitle"),
    cta_label: pick("cta_label"),
    seo_title: typeof obj.seo_title === "string" ? obj.seo_title.trim() : "",
    seo_description:
      typeof obj.seo_description === "string"
        ? obj.seo_description.trim()
        : "",
  };
}

function sanitizeAboutFields(
  raw: unknown,
  fallback: AboutPageLocalizedFields,
): AboutPageLocalizedFields {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const pick = (key: keyof AboutPageLocalizedFields) =>
    typeof obj[key] === "string" && (obj[key] as string).trim()
      ? (obj[key] as string).trim()
      : fallback[key];

  return {
    heading: pick("heading"),
    bio: pick("bio"),
    cta_label: pick("cta_label"),
    seo_title: typeof obj.seo_title === "string" ? obj.seo_title.trim() : "",
    seo_description:
      typeof obj.seo_description === "string"
        ? obj.seo_description.trim()
        : "",
  };
}

export function normalizeMainPageContent(raw?: unknown): MainPageContent {
  const data =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const allowedHrefs = new Set<string>(ALLOWED_CTA_ROUTES.map((r) => r.href));
  const rawHref = typeof data.cta_href === "string" ? data.cta_href.trim() : "";

  const rawFocal =
    typeof data.bg_focal_point === "string" ? data.bg_focal_point : "center";
  const focalPoint: FocalPoint =
    rawFocal === "top" || rawFocal === "bottom" ? rawFocal : "center";

  const rawOpacity = Number(data.overlay_opacity);
  const overlayOpacity = Number.isFinite(rawOpacity)
    ? Math.min(80, Math.max(0, Math.round(rawOpacity)))
    : DEFAULT_MAIN_PAGE_CONTENT.overlay_opacity;

  const rawTranslations =
    data.translations && typeof data.translations === "object"
      ? (data.translations as Record<string, unknown>)
      : {};

  const rootEnFallback: MainPageLocalizedFields = {
    title:
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : DEFAULT_MAIN_TRANSLATIONS.en.title,
    subtitle:
      typeof data.subtitle === "string" && data.subtitle.trim()
        ? data.subtitle.trim()
        : DEFAULT_MAIN_TRANSLATIONS.en.subtitle,
    cta_label:
      typeof data.cta_label === "string" && data.cta_label.trim()
        ? data.cta_label.trim()
        : DEFAULT_MAIN_TRANSLATIONS.en.cta_label,
    seo_title:
      typeof data.seo_title === "string" ? data.seo_title.trim() : "",
    seo_description:
      typeof data.seo_description === "string"
        ? data.seo_description.trim()
        : "",
  };

  const translations = {} as Record<PublicLocale, MainPageLocalizedFields>;
  for (const loc of PUBLIC_LOCALES) {
    translations[loc] = sanitizeMainFields(
      rawTranslations[loc],
      loc === "en" ? rootEnFallback : DEFAULT_MAIN_TRANSLATIONS[loc],
    );
  }

  return {
    ...translations.en,
    cta_href: allowedHrefs.has(rawHref)
      ? rawHref
      : DEFAULT_MAIN_PAGE_CONTENT.cta_href,
    bg_image_url:
      typeof data.bg_image_url === "string" && data.bg_image_url.trim()
        ? data.bg_image_url.trim()
        : DEFAULT_MAIN_PAGE_CONTENT.bg_image_url,
    bg_image_path:
      typeof data.bg_image_path === "string" && data.bg_image_path.trim()
        ? data.bg_image_path.trim()
        : null,
    bg_focal_point: focalPoint,
    overlay_opacity: overlayOpacity,
    translations,
  };
}

export function normalizeAboutPageContent(raw?: unknown): AboutPageContent {
  const data =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const allowedHrefs = new Set<string>(ALLOWED_CTA_ROUTES.map((r) => r.href));
  const rawHref = typeof data.cta_href === "string" ? data.cta_href.trim() : "";

  const rawTranslations =
    data.translations && typeof data.translations === "object"
      ? (data.translations as Record<string, unknown>)
      : {};

  const rootEnFallback: AboutPageLocalizedFields = {
    heading:
      typeof data.heading === "string" && data.heading.trim()
        ? data.heading.trim()
        : DEFAULT_ABOUT_TRANSLATIONS.en.heading,
    bio:
      typeof data.bio === "string" && data.bio.trim()
        ? data.bio.trim()
        : DEFAULT_ABOUT_TRANSLATIONS.en.bio,
    cta_label:
      typeof data.cta_label === "string" && data.cta_label.trim()
        ? data.cta_label.trim()
        : DEFAULT_ABOUT_TRANSLATIONS.en.cta_label,
    seo_title:
      typeof data.seo_title === "string" ? data.seo_title.trim() : "",
    seo_description:
      typeof data.seo_description === "string"
        ? data.seo_description.trim()
        : "",
  };

  const translations = {} as Record<PublicLocale, AboutPageLocalizedFields>;
  for (const loc of PUBLIC_LOCALES) {
    translations[loc] = sanitizeAboutFields(
      rawTranslations[loc],
      loc === "en" ? rootEnFallback : DEFAULT_ABOUT_TRANSLATIONS[loc],
    );
  }

  const rawOpacity = Number(data.overlay_opacity);
  const overlayOpacity = Number.isFinite(rawOpacity)
    ? Math.min(95, Math.max(0, Math.round(rawOpacity)))
    : DEFAULT_ABOUT_PAGE_CONTENT.overlay_opacity;

  return {
    ...translations.en,
    cta_href: allowedHrefs.has(rawHref)
      ? rawHref
      : DEFAULT_ABOUT_PAGE_CONTENT.cta_href,
    portrait_url:
      typeof data.portrait_url === "string" && data.portrait_url.trim()
        ? data.portrait_url.trim()
        : null,
    portrait_path:
      typeof data.portrait_path === "string" && data.portrait_path.trim()
        ? data.portrait_path.trim()
        : null,
    bg_image_url:
      typeof data.bg_image_url === "string" && data.bg_image_url.trim()
        ? data.bg_image_url.trim()
        : null,
    bg_image_path:
      typeof data.bg_image_path === "string" && data.bg_image_path.trim()
        ? data.bg_image_path.trim()
        : null,
    overlay_opacity: overlayOpacity,
    translations,
  };
}

export function resolveMainPageLocale(
  content: MainPageContent,
  locale: PublicLocale,
): MainPageLocalizedFields {
  const en = content.translations.en;
  const target = content.translations[locale];
  if (!target || locale === "en") return en;

  return {
    title: target.title || en.title,
    subtitle: target.subtitle || en.subtitle,
    cta_label: target.cta_label || en.cta_label,
    seo_title: target.seo_title || en.seo_title,
    seo_description: target.seo_description || en.seo_description,
  };
}

export function resolveAboutPageLocale(
  content: AboutPageContent,
  locale: PublicLocale,
): AboutPageLocalizedFields {
  const en = content.translations.en;
  const target = content.translations[locale];
  if (!target || locale === "en") return en;

  return {
    heading: target.heading || en.heading,
    bio: target.bio || en.bio,
    cta_label: target.cta_label || en.cta_label,
    seo_title: target.seo_title || en.seo_title,
    seo_description: target.seo_description || en.seo_description,
  };
}

export function getObjectPosition(focal: FocalPoint): string {
  if (focal === "top") return "center top";
  if (focal === "bottom") return "center bottom";
  return "center center";
}

export type ServiceIconKey =
  | "paintbrush"
  | "pentool"
  | "palette"
  | "frame"
  | "book"
  | "pencil"
  | "brush"
  | "canvas";

export type ServicesBgFamilyId = "berry" | "plum" | "sage" | "sand";

export type ServicesBgTheme =
  | "berry-1"
  | "berry-2"
  | "berry-3"
  | "berry-4"
  | "plum-1"
  | "plum-2"
  | "plum-3"
  | "plum-4"
  | "sage-1"
  | "sage-2"
  | "sage-3"
  | "sage-4"
  | "sand-1"
  | "sand-2"
  | "sand-3"
  | "sand-4";

export interface ServicesBgShadeOption {
  id: ServicesBgTheme;
  label: string;
  labelUk: string;
  /** Tailwind classes applied to both the live /services page and CMS preview */
  pageClass: string;
  /** Swatch classes reflecting light + dark mode */
  swatchClass: string;
}

export interface ServicesBgFamily {
  id: ServicesBgFamilyId;
  label: string;
  labelUk: string;
  swatchClass: string;
  shades: ServicesBgShadeOption[];
}

/**
 * 4 Luromart palette color families × 4 distinct theme-aware shades.
 * Every shade is chosen to contrast with both `bg-card` (#fff / #4d2d52)
 * and the CTA button `bg-accent` (#ffcf9c / #9a4c95) in light and dark mode.
 */
export const SERVICES_BG_FAMILIES: ServicesBgFamily[] = [
  {
    id: "berry",
    label: "Berry",
    labelUk: "Ягідний",
    swatchClass: "bg-[#ca054d] dark:bg-[#5c0d2c]",
    shades: [
      {
        id: "berry-1",
        label: "Blush Rose",
        labelUk: "Ніжна троянда",
        pageClass:
          "bg-[#f9dce6] text-[#3b1c32] dark:bg-[#2d1222] dark:text-[#f4eaec]",
        swatchClass: "bg-[#f9dce6] dark:bg-[#2d1222]",
      },
      {
        id: "berry-2",
        label: "Studio Berry",
        labelUk: "Студійний ягідний",
        pageClass:
          "bg-[#ca054d] text-white dark:bg-[#5c0d2c] dark:text-[#f4eaec]",
        swatchClass: "bg-[#ca054d] dark:bg-[#5c0d2c]",
      },
      {
        id: "berry-3",
        label: "Deep Burgundy",
        labelUk: "Глибокий бордо",
        pageClass:
          "bg-[#8c0c3c] text-white dark:bg-[#3f0920] dark:text-[#f4eaec]",
        swatchClass: "bg-[#8c0c3c] dark:bg-[#3f0920]",
      },
      {
        id: "berry-4",
        label: "Dark Wine",
        labelUk: "Темне вино",
        pageClass:
          "bg-[#4a0823] text-white dark:bg-[#1e0814] dark:text-[#f4eaec]",
        swatchClass: "bg-[#4a0823] dark:bg-[#1e0814]",
      },
    ],
  },
  {
    id: "plum",
    label: "Plum",
    labelUk: "Сливовий",
    swatchClass: "bg-[#3b1c32] dark:bg-[#1d1a31]",
    shades: [
      {
        id: "plum-1",
        label: "Soft Lilac",
        labelUk: "Світлий бузок",
        pageClass:
          "bg-[#ece4f2] text-[#3b1c32] dark:bg-[#1d1a31] dark:text-[#f4eaec]",
        swatchClass: "bg-[#ece4f2] dark:bg-[#1d1a31]",
      },
      {
        id: "plum-2",
        label: "Dusty Mauve",
        labelUk: "Припилена слива",
        pageClass:
          "bg-[#6b3a5e] text-white dark:bg-[#2a1f3d] dark:text-[#f4eaec]",
        swatchClass: "bg-[#6b3a5e] dark:bg-[#2a1f3d]",
      },
      {
        id: "plum-3",
        label: "Royal Plum",
        labelUk: "Королівська слива",
        pageClass:
          "bg-[#3b1c32] text-white dark:bg-[#141122] dark:text-[#f4eaec]",
        swatchClass: "bg-[#3b1c32] dark:bg-[#141122]",
      },
      {
        id: "plum-4",
        label: "Midnight Indigo",
        labelUk: "Опівнічний індиго",
        pageClass:
          "bg-[#210f1d] text-white dark:bg-[#0d0a17] dark:text-[#f4eaec]",
        swatchClass: "bg-[#210f1d] dark:bg-[#0d0a17]",
      },
    ],
  },
  {
    id: "sage",
    label: "Sage",
    labelUk: "Шавлія",
    swatchClass: "bg-[#a4d4b4] dark:bg-[#1d3b30]",
    shades: [
      {
        id: "sage-1",
        label: "Mint Mist",
        labelUk: "М'ятний туман",
        pageClass:
          "bg-[#e3f2e8] text-[#1f3a2c] dark:bg-[#13261f] dark:text-[#e8f5ee]",
        swatchClass: "bg-[#e3f2e8] dark:bg-[#13261f]",
      },
      {
        id: "sage-2",
        label: "Studio Sage",
        labelUk: "Студійна шавлія",
        pageClass:
          "bg-[#a4d4b4] text-[#1f3a2c] dark:bg-[#1d3b30] dark:text-[#e8f5ee]",
        swatchClass: "bg-[#a4d4b4] dark:bg-[#1d3b30]",
      },
      {
        id: "sage-3",
        label: "Eucalyptus",
        labelUk: "Евкаліпт",
        pageClass:
          "bg-[#3d6b56] text-white dark:bg-[#102b22] dark:text-[#e8f5ee]",
        swatchClass: "bg-[#3d6b56] dark:bg-[#102b22]",
      },
      {
        id: "sage-4",
        label: "Deep Pine",
        labelUk: "Глибока хвоя",
        pageClass:
          "bg-[#1d3b2e] text-white dark:bg-[#0a1a15] dark:text-[#e8f5ee]",
        swatchClass: "bg-[#1d3b2e] dark:bg-[#0a1a15]",
      },
    ],
  },
  {
    id: "sand",
    label: "Terracotta",
    labelUk: "Теракота",
    swatchClass: "bg-[#b96d40] dark:bg-[#4d2c1d]",
    shades: [
      {
        id: "sand-1",
        label: "Warm Canvas",
        labelUk: "Тепле полотно",
        pageClass:
          "bg-[#fdf5f0] text-[#3b1c32] dark:bg-[#241914] dark:text-[#f4eaec]",
        swatchClass: "bg-[#fdf5f0] dark:bg-[#241914]",
      },
      {
        id: "sand-2",
        label: "Warm Clay",
        labelUk: "Тепла глина",
        pageClass:
          "bg-[#e6c9b5] text-[#3b1c32] dark:bg-[#38241b] dark:text-[#f4eaec]",
        swatchClass: "bg-[#e6c9b5] dark:bg-[#38241b]",
      },
      {
        id: "sand-3",
        label: "Terracotta",
        labelUk: "Теракота",
        pageClass:
          "bg-[#b96d40] text-white dark:bg-[#4d2c1d] dark:text-[#f4eaec]",
        swatchClass: "bg-[#b96d40] dark:bg-[#4d2c1d]",
      },
      {
        id: "sand-4",
        label: "Dark Espresso",
        labelUk: "Темний еспресо",
        pageClass:
          "bg-[#5c321c] text-white dark:bg-[#1a110d] dark:text-[#f4eaec]",
        swatchClass: "bg-[#5c321c] dark:bg-[#1a110d]",
      },
    ],
  },
];

export const SERVICES_BG_SHADE_MAP: Record<
  ServicesBgTheme,
  ServicesBgShadeOption
> = Object.fromEntries(
  SERVICES_BG_FAMILIES.flatMap((fam) => fam.shades.map((s) => [s.id, s])),
) as Record<ServicesBgTheme, ServicesBgShadeOption>;

export const ALLOWED_SERVICES_BG_THEMES: ServicesBgTheme[] = Object.keys(
  SERVICES_BG_SHADE_MAP,
) as ServicesBgTheme[];

export const MAX_SERVICE_SLIDES = 3;

export const ALLOWED_SERVICE_ICONS: ServiceIconKey[] = [
  "paintbrush",
  "pentool",
  "palette",
  "frame",
  "book",
  "pencil",
  "brush",
  "canvas",
];

export interface ServiceSlideImage {
  id: string;
  url: string;
  path: string;
}

export interface ServiceItemLocalized {
  title: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  icon: ServiceIconKey;
  custom_icon_url?: string | null;
  custom_icon_path?: string | null;
  slides: ServiceSlideImage[];
  translations: Record<PublicLocale, ServiceItemLocalized>;
}

export interface ServicesPageLocalizedFields {
  eyebrow: string;
  heading: string;
  cta_prompt: string;
  cta_label: string;
  seo_title: string;
  seo_description: string;
}

export interface ServicesPageContent extends ServicesPageLocalizedFields {
  cta_href: string;
  bg_theme: ServicesBgTheme;
  services: ServiceItem[];
  translations: Record<PublicLocale, ServicesPageLocalizedFields>;
}

const DEFAULT_SERVICES_PAGE_TRANSLATIONS: Record<
  PublicLocale,
  ServicesPageLocalizedFields
> = {
  en: {
    eyebrow: "Services",
    heading: "For you",
    cta_prompt: "...In that case, I invite you to contact me!",
    cta_label: "CONTACT ME!",
    seo_title: "",
    seo_description: "",
  },
  uk: {
    eyebrow: "Послуги",
    heading: "Для вас",
    cta_prompt: "...У такому разі запрошую зв'язатися зі мною!",
    cta_label: "ЗВ'ЯЗАТИСЯ!",
    seo_title: "",
    seo_description: "",
  },
  pl: {
    eyebrow: "Usługi",
    heading: "Dla Ciebie",
    cta_prompt: "...W takim razie zapraszam do kontaktu!",
    cta_label: "SKONTAKTUJ SIĘ!",
    seo_title: "",
    seo_description: "",
  },
  ru: {
    eyebrow: "Услуги",
    heading: "Для вас",
    cta_prompt: "...В таком случае приглашаю связаться со мной!",
    cta_label: "СВЯЗАТЬСЯ!",
    seo_title: "",
    seo_description: "",
  },
};

export const DEFAULT_SERVICE_ITEMS: ServiceItem[] = [
  {
    id: "service-painting",
    icon: "paintbrush",
    slides: [],
    translations: {
      en: {
        title: "Painting",
        description:
          "A picture? Or maybe a custom portrait? How about one for the whole family? Or a painting that will fit into your home? I will paint anything you desire!",
      },
      uk: {
        title: "Живопис",
        description:
          "Картина? Або, можливо, портрет на замовлення? Як щодо сімейного портрета? Чи картини, що ідеально доповнить ваш інтер'єр? Я напишу все, що ви побажаєте!",
      },
      pl: {
        title: "Malarstwo",
        description:
          "Obraz? A może portret na zamówienie? Co powiesz na portret całej rodziny? Albo obraz idealnie dopasowany do Twojego wnętrza? Namaluję wszystko, czego zapragniesz!",
      },
      ru: {
        title: "Живопись",
        description:
          "Картина? Или, может быть, портрет на заказ? Как насчёт портрета для всей семьи? Или картины, которая идеально впишется в ваш дом? Я напишу всё, что вы пожелаете!",
      },
    },
  },
  {
    id: "service-illustration",
    icon: "pentool",
    slides: [],
    translations: {
      en: {
        title: "Illustration",
        description:
          "If you have something you'd like to transfer from the world of imagination onto a piece of paper.",
      },
      uk: {
        title: "Ілюстрація",
        description:
          "Якщо у вас є ідея, яку ви хочете перенести зі світу уяви на аркуш паперу.",
      },
      pl: {
        title: "Ilustracja",
        description:
          "Jeśli masz coś, co chciałbyś przenieść ze świata wyobraźni na kartkę papieru.",
      },
      ru: {
        title: "Иллюстрация",
        description:
          "Если у вас есть идея, которую вы хотите перенести из мира воображения на лист бумаги.",
      },
    },
  },
];

export const DEFAULT_SERVICES_PAGE_CONTENT: ServicesPageContent = {
  ...DEFAULT_SERVICES_PAGE_TRANSLATIONS.en,
  cta_href: "/contacts",
  bg_theme: "berry-2",
  services: DEFAULT_SERVICE_ITEMS.map((item) => ({
    ...item,
    slides: [...item.slides],
    translations: {
      en: { ...item.translations.en },
      uk: { ...item.translations.uk },
      pl: { ...item.translations.pl },
      ru: { ...item.translations.ru },
    },
  })),
  translations: {
    en: { ...DEFAULT_SERVICES_PAGE_TRANSLATIONS.en },
    uk: { ...DEFAULT_SERVICES_PAGE_TRANSLATIONS.uk },
    pl: { ...DEFAULT_SERVICES_PAGE_TRANSLATIONS.pl },
    ru: { ...DEFAULT_SERVICES_PAGE_TRANSLATIONS.ru },
  },
};

function sanitizeServicesPageFields(
  raw: unknown,
  fallback: ServicesPageLocalizedFields,
): ServicesPageLocalizedFields {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const pick = (key: keyof ServicesPageLocalizedFields) =>
    typeof obj[key] === "string" && (obj[key] as string).trim()
      ? (obj[key] as string).trim()
      : fallback[key];

  return {
    eyebrow: pick("eyebrow"),
    heading: pick("heading"),
    cta_prompt: pick("cta_prompt"),
    cta_label: pick("cta_label"),
    seo_title: typeof obj.seo_title === "string" ? obj.seo_title.trim() : "",
    seo_description:
      typeof obj.seo_description === "string"
        ? obj.seo_description.trim()
        : "",
  };
}

function sanitizeServiceItem(raw: unknown, index: number): ServiceItem | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const id =
    typeof obj.id === "string" && obj.id.trim()
      ? obj.id.trim()
      : `service-${index + 1}`;

  const rawIcon = typeof obj.icon === "string" ? obj.icon : "paintbrush";
  const icon: ServiceIconKey = ALLOWED_SERVICE_ICONS.includes(
    rawIcon as ServiceIconKey,
  )
    ? (rawIcon as ServiceIconKey)
    : "paintbrush";

  const rawSlides = Array.isArray(obj.slides) ? obj.slides : [];
  const slides: ServiceSlideImage[] = rawSlides
    .map((s, sIdx) => {
      if (!s || typeof s !== "object") return null;
      const so = s as Record<string, unknown>;
      const url = typeof so.url === "string" ? so.url.trim() : "";
      const path = typeof so.path === "string" ? so.path.trim() : "";
      if (!url) return null;
      return {
        id:
          typeof so.id === "string" && so.id.trim()
            ? so.id.trim()
            : `slide-${sIdx + 1}`,
        url,
        path,
      };
    })
    .filter((s): s is ServiceSlideImage => s !== null)
    .slice(0, MAX_SERVICE_SLIDES);

  const rawTranslations =
    obj.translations && typeof obj.translations === "object"
      ? (obj.translations as Record<string, unknown>)
      : {};

  const enRaw =
    rawTranslations.en && typeof rawTranslations.en === "object"
      ? (rawTranslations.en as Record<string, unknown>)
      : {};
  const enTitle =
    typeof enRaw.title === "string" && enRaw.title.trim()
      ? enRaw.title.trim()
      : "New Service";
  const enDesc =
    typeof enRaw.description === "string" ? enRaw.description.trim() : "";

  const translations = {} as Record<PublicLocale, ServiceItemLocalized>;
  for (const loc of PUBLIC_LOCALES) {
    const locObj =
      rawTranslations[loc] && typeof rawTranslations[loc] === "object"
        ? (rawTranslations[loc] as Record<string, unknown>)
        : {};
    translations[loc] = {
      title:
        typeof locObj.title === "string" && locObj.title.trim()
          ? locObj.title.trim()
          : loc === "en"
            ? enTitle
            : "",
      description:
        typeof locObj.description === "string"
          ? locObj.description.trim()
          : loc === "en"
            ? enDesc
            : "",
    };
  }

  const custom_icon_url =
    typeof obj.custom_icon_url === "string" && obj.custom_icon_url.trim()
      ? obj.custom_icon_url.trim()
      : null;
  const custom_icon_path =
    typeof obj.custom_icon_path === "string" && obj.custom_icon_path.trim()
      ? obj.custom_icon_path.trim()
      : null;

  return { id, icon, custom_icon_url, custom_icon_path, slides, translations };
}

export function normalizeServicesPageContent(
  raw?: unknown,
): ServicesPageContent {
  const data =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const allowedHrefs = new Set<string>(ALLOWED_CTA_ROUTES.map((r) => r.href));
  const rawHref = typeof data.cta_href === "string" ? data.cta_href.trim() : "";

  const rawTranslations =
    data.translations && typeof data.translations === "object"
      ? (data.translations as Record<string, unknown>)
      : {};

  const translations = {} as Record<PublicLocale, ServicesPageLocalizedFields>;
  for (const loc of PUBLIC_LOCALES) {
    translations[loc] = sanitizeServicesPageFields(
      rawTranslations[loc],
      DEFAULT_SERVICES_PAGE_TRANSLATIONS[loc],
    );
  }

  let services: ServiceItem[];
  if (Array.isArray(data.services)) {
    const parsed = data.services
      .map((item, idx) => sanitizeServiceItem(item, idx))
      .filter((item): item is ServiceItem => item !== null);
    services =
      parsed.length > 0 ? parsed : DEFAULT_SERVICES_PAGE_CONTENT.services;
  } else {
    services = DEFAULT_SERVICES_PAGE_CONTENT.services;
  }

  const LEGACY_BG_MAP: Record<string, ServicesBgTheme> = {
    primary: "berry-2",
    background: "sand-1",
    secondary: "sage-2",
    accent: "sand-2",
    muted: "plum-1",
    wine: "berry-3",
    charcoal: "plum-4",
    slate: "plum-3",
    cream: "sand-1",
  };
  const rawBgTheme =
    typeof data.bg_theme === "string" ? data.bg_theme.trim() : "berry-2";
  const bg_theme: ServicesBgTheme = ALLOWED_SERVICES_BG_THEMES.includes(
    rawBgTheme as ServicesBgTheme,
  )
    ? (rawBgTheme as ServicesBgTheme)
    : LEGACY_BG_MAP[rawBgTheme] || "berry-2";

  return {
    ...translations.en,
    cta_href: allowedHrefs.has(rawHref)
      ? rawHref
      : DEFAULT_SERVICES_PAGE_CONTENT.cta_href,
    bg_theme,
    services,
    translations,
  };
}

export function resolveServicesPageLocale(
  content: ServicesPageContent,
  locale: PublicLocale,
): ServicesPageLocalizedFields {
  const en = content.translations.en;
  const target = content.translations[locale];
  if (!target || locale === "en") return en;

  return {
    eyebrow: target.eyebrow || en.eyebrow,
    heading: target.heading || en.heading,
    cta_prompt: target.cta_prompt || en.cta_prompt,
    cta_label: target.cta_label || en.cta_label,
    seo_title: target.seo_title || en.seo_title,
    seo_description: target.seo_description || en.seo_description,
  };
}

export function resolveServiceItemLocale(
  item: ServiceItem,
  locale: PublicLocale,
): ServiceItemLocalized {
  const en = item.translations.en;
  const target = item.translations[locale];
  if (!target || locale === "en") return en;

  return {
    title: target.title || en.title,
    description: target.description || en.description,
  };
}
