import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getPublicLocale } from "@/i18n/server";
import type { PublicLocale } from "@/i18n/config";
import {
  normalizeServicesPageContent,
  resolveServiceItemLocale,
  resolveServicesPageLocale,
  type ServicesBgTheme,
  type ServicesPageContent,
} from "@/lib/site-content";
import ServicesGridClient from "@/components/ServicesGridClient";

const BG_THEME_CLASSES: Record<ServicesBgTheme, string> = {
  primary: "bg-primary text-primary-foreground",
  background: "bg-background text-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  accent: "bg-accent text-accent-foreground",
  muted: "bg-muted text-foreground",
  wine: "bg-[#4c0519] text-white",
  charcoal: "bg-[#18181b] text-white",
  slate: "bg-[#1e293b] text-white",
  cream: "bg-[#f8efe6] text-[#3b1c32]",
};

const CARD_UI_TEXT: Record<
  PublicLocale,
  { tapHint: string; backLabel: string; emptySlidesLabel: string }
> = {
  en: {
    tapHint: "Click to see examples",
    backLabel: "Back",
    emptySlidesLabel: "Work examples coming soon",
  },
  uk: {
    tapHint: "Натисніть, щоб переглянути роботи",
    backLabel: "Назад",
    emptySlidesLabel: "Приклади робіт незабаром",
  },
  pl: {
    tapHint: "Kliknij, aby zobaczyć przykłady",
    backLabel: "Wróć",
    emptySlidesLabel: "Przykłady prac już wkrótce",
  },
  ru: {
    tapHint: "Нажмите, чтобы посмотреть работы",
    backLabel: "Назад",
    emptySlidesLabel: "Примеры работ скоро появятся",
  },
};

async function getServicesPageContent(): Promise<ServicesPageContent> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "services")
    .maybeSingle();

  return normalizeServicesPageContent(data?.content);
}

export async function generateMetadata(): Promise<Metadata> {
  const [content, locale] = await Promise.all([
    getServicesPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveServicesPageLocale(content, locale);

  const title = text.seo_title || `${text.eyebrow} — Luromart Studio`;
  const description =
    text.seo_description ||
    content.services
      .map((s) => resolveServiceItemLocale(s, locale).title)
      .join(", ");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export default async function ServicesPage() {
  const [content, locale] = await Promise.all([
    getServicesPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveServicesPageLocale(content, locale);
  const ui = CARD_UI_TEXT[locale] || CARD_UI_TEXT.en;

  const resolvedServices = content.services.map((svc) => {
    const loc = resolveServiceItemLocale(svc, locale);
    return {
      id: svc.id,
      icon: svc.icon,
      custom_icon_url: svc.custom_icon_url,
      title: loc.title,
      description: loc.description,
      slides: svc.slides,
    };
  });

  return (
    <div className={`flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] w-full px-4 sm:px-6 lg:px-8 py-14 transition-colors ${BG_THEME_CLASSES[content.bg_theme] || BG_THEME_CLASSES.primary}`}>
      <div className="w-full max-w-6xl mx-auto text-center flex flex-col items-center">
        <p className="text-sm font-bold tracking-widest uppercase mb-2 opacity-80">
          {text.eyebrow}
        </p>
        <h1 className="text-4xl md:text-5xl font-bold mb-14">{text.heading}</h1>

        <ServicesGridClient
          services={resolvedServices}
          tapHint={ui.tapHint}
          backLabel={ui.backLabel}
          emptySlidesLabel={ui.emptySlidesLabel}
        />

        <div className="flex flex-col items-center mt-14">
          <p className="text-lg font-bold uppercase tracking-widest mb-6">
            {text.cta_prompt}
          </p>
          <Link
            href={content.cta_href}
            className="bg-accent text-accent-foreground px-8 py-3 rounded-lg font-bold shadow-lg hover:brightness-110 transition-all"
          >
            {text.cta_label}
          </Link>
        </div>
      </div>
    </div>
  );
}
