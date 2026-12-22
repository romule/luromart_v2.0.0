import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getPublicLocale } from "@/i18n/server";
import {
  getObjectPosition,
  normalizeMainPageContent,
  resolveMainPageLocale,
  type MainPageContent,
} from "@/lib/site-content";

async function getMainPageContent(): Promise<MainPageContent> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "main")
    .maybeSingle();

  return normalizeMainPageContent(data?.content);
}

export async function generateMetadata(): Promise<Metadata> {
  const [content, locale] = await Promise.all([
    getMainPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveMainPageLocale(content, locale);

  const title = text.seo_title || `${text.title} — Luromart Studio`;
  const description =
    text.seo_description ||
    `${text.subtitle} Original paintings, custom portraits, and art classes in Halifax, Nova Scotia.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: content.bg_image_url }],
    },
  };
}

export default async function MainPage() {
  const [content, locale] = await Promise.all([
    getMainPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveMainPageLocale(content, locale);
  const overlayAlpha = Math.min(80, Math.max(0, content.overlay_opacity)) / 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] w-full relative overflow-hidden bg-slate-950">
      <div className="absolute inset-0 z-0">
        <Image
          src={content.bg_image_url}
          alt={text.title}
          fill
          preload
          quality={90}
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: getObjectPosition(content.bg_focal_point) }}
        />
        <div
          className="absolute inset-0"
          style={{ backgroundColor: `rgba(0, 0, 0, ${overlayAlpha})` }}
        />
      </div>

      <div className="relative z-10 text-center px-4 flex flex-col items-center max-w-4xl">
        <h1 className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-xl font-serif tracking-tight mb-4">
          {text.title}
        </h1>
        <p className="text-xl md:text-2xl text-white/90 font-medium tracking-widest drop-shadow-md mb-8">
          {text.subtitle}
        </p>
        <Link
          href={content.cta_href}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-bold shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          {text.cta_label}
        </Link>
      </div>
    </div>
  );
}
