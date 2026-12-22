import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { getPublicLocale } from "@/i18n/server";
import {
  normalizeAboutPageContent,
  resolveAboutPageLocale,
  type AboutPageContent,
} from "@/lib/site-content";

async function getAboutPageContent(): Promise<AboutPageContent> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "about")
    .maybeSingle();

  return normalizeAboutPageContent(data?.content);
}

export async function generateMetadata(): Promise<Metadata> {
  const [content, locale] = await Promise.all([
    getAboutPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveAboutPageLocale(content, locale);

  const title = text.seo_title || `${text.heading} — Luromart Studio`;
  const description =
    text.seo_description ||
    text.bio.replace(/\s+/g, " ").trim().slice(0, 155);

  const ogImage = content.portrait_url || content.bg_image_url;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function AboutPage() {
  const [content, locale] = await Promise.all([
    getAboutPageContent(),
    getPublicLocale(),
  ]);
  const text = resolveAboutPageLocale(content, locale);
  const paragraphs = text.bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasBg = Boolean(content.bg_image_url);
  const overlayAlpha = Math.min(95, Math.max(0, content.overlay_opacity)) / 100;

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] w-full bg-background text-foreground px-4 sm:px-6 lg:px-8 py-12 lg:py-16 overflow-hidden">
      {hasBg && content.bg_image_url && (
        <div className="absolute inset-0 z-0">
          <Image
            src={content.bg_image_url}
            alt=""
            fill
            quality={85}
            sizes="100vw"
            className="object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: `rgba(0, 0, 0, ${overlayAlpha})` }}
          />
        </div>
      )}

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col gap-8 lg:gap-10">
        {/* TOP ROW: HEADING LEFT + BUTTON RIGHT (ALIGNED TO PHOTO RIGHT EDGE) */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${
            hasBg ? "border-white/20" : "border-border"
          }`}
        >
          <h1
            className={`text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight ${
              hasBg ? "text-white drop-shadow-md" : "text-foreground"
            }`}
          >
            {text.heading}
          </h1>

          <Link
            href={content.cta_href}
            className={`inline-flex items-center justify-center self-start sm:self-auto shrink-0 px-7 py-3 rounded-xl font-bold text-sm tracking-wide shadow-md transition-all hover:opacity-90 active:scale-[0.98] ${
              hasBg
                ? "bg-primary text-primary-foreground"
                : "bg-foreground text-background dark:bg-card dark:text-card-foreground border border-border"
            }`}
          >
            {text.cta_label}
          </Link>
        </div>

        {/* 2-COLUMN RESPONSIVE CONTENT: BIO LEFT + ARTIST PHOTO RIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: BIOGRAPHY TEXT */}
          <div
            className={`${
              content.portrait_url ? "lg:col-span-7" : "lg:col-span-12"
            } text-base sm:text-lg leading-relaxed space-y-5 ${
              hasBg ? "text-white/90 drop-shadow-sm" : "text-foreground/85"
            }`}
          >
            {paragraphs.map((para, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>

          {/* RIGHT COLUMN: ARTIST PHOTO */}
          {content.portrait_url && (
            <div className="lg:col-span-5 w-full">
              <div className="relative w-full aspect-[4/5] max-h-[540px] rounded-2xl overflow-hidden border border-border/80 shadow-xl bg-muted/30">
                <Image
                  src={content.portrait_url}
                  alt={text.heading}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
