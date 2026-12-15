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

export const ALLOWED_CTA_ROUTES = [
  { href: "/about", label: "About Me (/about)" },
  { href: "/services", label: "My Services (/services)" },
  { href: "/portfolio", label: "My Works (/portfolio)" },
  { href: "/contacts", label: "Contacts (/contacts)" },
] as const;

const DEFAULT_TRANSLATIONS: Record<PublicLocale, MainPageLocalizedFields> = {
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

export const DEFAULT_MAIN_PAGE_CONTENT: MainPageContent = {
  ...DEFAULT_TRANSLATIONS.en,
  cta_href: "/about",
  bg_image_url:
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=2000&auto=format&fit=crop",
  bg_image_path: null,
  bg_focal_point: "center",
  overlay_opacity: 40,
  translations: {
    en: { ...DEFAULT_TRANSLATIONS.en },
    uk: { ...DEFAULT_TRANSLATIONS.uk },
    pl: { ...DEFAULT_TRANSLATIONS.pl },
    ru: { ...DEFAULT_TRANSLATIONS.ru },
  },
};

function sanitizeLocalizedFields(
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
      typeof obj.seo_description === "string" ? obj.seo_description.trim() : "",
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

  // Root fields act as legacy/canonical EN fallback
  const rootEnFallback: MainPageLocalizedFields = {
    title:
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : DEFAULT_TRANSLATIONS.en.title,
    subtitle:
      typeof data.subtitle === "string" && data.subtitle.trim()
        ? data.subtitle.trim()
        : DEFAULT_TRANSLATIONS.en.subtitle,
    cta_label:
      typeof data.cta_label === "string" && data.cta_label.trim()
        ? data.cta_label.trim()
        : DEFAULT_TRANSLATIONS.en.cta_label,
    seo_title: typeof data.seo_title === "string" ? data.seo_title.trim() : "",
    seo_description:
      typeof data.seo_description === "string"
        ? data.seo_description.trim()
        : "",
  };

  const translations = {} as Record<PublicLocale, MainPageLocalizedFields>;
  for (const loc of PUBLIC_LOCALES) {
    translations[loc] = sanitizeLocalizedFields(
      rawTranslations[loc],
      loc === "en" ? rootEnFallback : DEFAULT_TRANSLATIONS[loc],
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

export function getObjectPosition(focal: FocalPoint): string {
  if (focal === "top") return "center top";
  if (focal === "bottom") return "center bottom";
  return "center center";
}
