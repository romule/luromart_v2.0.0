export const PUBLIC_LOCALES = ["en", "uk", "pl", "ru"] as const;
export type PublicLocale = (typeof PUBLIC_LOCALES)[number];

export const ADMIN_LOCALES = ["en", "uk"] as const;
export type AdminLocale = (typeof ADMIN_LOCALES)[number];

export const DEFAULT_PUBLIC_LOCALE: PublicLocale = "en";
export const DEFAULT_ADMIN_LOCALE: AdminLocale = "en";

export const PUBLIC_LOCALE_COOKIE = "luromart_locale";
export const ADMIN_LOCALE_COOKIE = "luromart_admin_locale";

export const PUBLIC_LOCALE_META: Record<
  PublicLocale,
  { short: string; label: string; nativeName: string }
> = {
  en: { short: "EN", label: "English", nativeName: "English" },
  uk: { short: "UA", label: "Ukrainian", nativeName: "Українська" },
  pl: { short: "PL", label: "Polish", nativeName: "Polski" },
  ru: { short: "RU", label: "Russian", nativeName: "Русский" },
};

export const ADMIN_LOCALE_META: Record<
  AdminLocale,
  { short: string; label: string; nativeName: string }
> = {
  en: { short: "EN", label: "English", nativeName: "English" },
  uk: { short: "UA", label: "Ukrainian", nativeName: "Українська" },
};

export function isPublicLocale(val?: string | null): val is PublicLocale {
  return Boolean(val && (PUBLIC_LOCALES as readonly string[]).includes(val));
}

export function isAdminLocale(val?: string | null): val is AdminLocale {
  return Boolean(val && (ADMIN_LOCALES as readonly string[]).includes(val));
}
