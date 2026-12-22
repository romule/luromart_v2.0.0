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
