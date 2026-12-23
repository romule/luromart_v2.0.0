"use client";

import { useState } from "react";
import {
  Paintbrush,
  PenTool,
  Palette,
  Frame,
  BookOpen,
  Pencil,
  Brush,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Images,
} from "lucide-react";
import type { ServiceIconKey, ServiceSlideImage } from "@/lib/site-content";
import { CMS_ZONE_STYLES } from "@/lib/cms-zones";

export type ServiceCardZoneKey = "title" | "icon" | "description";

export function ServiceIcon({
  icon,
  size = 36,
  className = "",
}: {
  icon: ServiceIconKey;
  size?: number;
  className?: string;
}) {
  switch (icon) {
    case "pentool":
      return <PenTool size={size} className={className} />;
    case "palette":
      return <Palette size={size} className={className} />;
    case "frame":
      return <Frame size={size} className={className} />;
    case "book":
      return <BookOpen size={size} className={className} />;
    case "pencil":
      return <Pencil size={size} className={className} />;
    case "brush":
      return <Brush size={size} className={className} />;
    case "canvas":
      return <ImageIcon size={size} className={className} />;
    case "paintbrush":
    default:
      return <Paintbrush size={size} className={className} />;
  }
}

export interface ResolvedServiceCardData {
  id: string;
  icon: ServiceIconKey;
  custom_icon_url?: string | null;
  title: string;
  description: string;
  slides: ServiceSlideImage[];
}

export function ServiceFlipCard({
  service,
  tapHint = "Click to see examples",
  backLabel = "Back",
  emptySlidesLabel = "Examples coming soon",
  showGuides = false,
  activeZone = null,
  zoneLabels,
}: {
  service: ResolvedServiceCardData;
  tapHint?: string;
  backLabel?: string;
  emptySlidesLabel?: string;
  showGuides?: boolean;
  activeZone?: ServiceCardZoneKey | null;
  zoneLabels?: { title: string; icon: string; description: string };
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const slides = service.slides || [];
  const safeIndex = slides.length > 0 ? slideIndex % slides.length : 0;

  const labels = zoneLabels || {
    title: "Header",
    icon: "Icon",
    description: "Description",
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (slides.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (slides.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      className="w-full sm:w-[320px] md:w-[340px] h-[380px] [perspective:1200px] group cursor-pointer"
      onClick={() => setIsFlipped((prev) => !prev)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        }
      }}
      aria-label={`${service.title} — ${isFlipped ? backLabel : tapHint}`}
    >
      <div
        className={`relative w-full h-full transition-all duration-500 [transform-style:preserve-3d] ${
          isFlipped
            ? "[transform:rotateY(180deg)]"
            : "group-hover:-translate-y-2 group-hover:scale-[1.015]"
        }`}
      >
        {/* FRONT FACE: HEADER -> ICON -> DESCRIPTION */}
        <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl bg-card/95 text-card-foreground border border-border/70 shadow-xl group-hover:shadow-2xl transition-shadow p-6 flex flex-col items-center text-center justify-between gap-2">
          {/* HEADER ZONE */}
          <div className={`relative w-full ${showGuides ? "pt-3" : ""}`}>
            {showGuides && (
              <span
                className={`absolute -top-1 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${CMS_ZONE_STYLES.amber.tab}`}
              >
                {labels.title}
              </span>
            )}
            <div
              className={`rounded-xl px-2 py-1 transition-all duration-200 ${
                showGuides
                  ? `border-2 ${CMS_ZONE_STYLES.amber.previewBorder} ${
                      activeZone === "title"
                        ? CMS_ZONE_STYLES.amber.previewActive
                        : ""
                    }`
                  : ""
              }`}
            >
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground line-clamp-2">
                {service.title}
              </h3>
            </div>
          </div>

          {/* ICON ZONE */}
          <div className={`relative ${showGuides ? "pt-3" : ""}`}>
            {showGuides && (
              <span
                className={`absolute -top-1 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x whitespace-nowrap ${CMS_ZONE_STYLES.sky.tab}`}
              >
                {labels.icon}
              </span>
            )}
            <div
              className={`rounded-full p-1 transition-all duration-200 ${
                showGuides
                  ? `border-2 ${CMS_ZONE_STYLES.sky.previewBorder} ${
                      activeZone === "icon"
                        ? CMS_ZONE_STYLES.sky.previewActive
                        : ""
                    }`
                  : ""
              }`}
            >
              <div className="w-20 h-20 rounded-full bg-primary/12 text-primary border border-primary/20 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-110 overflow-hidden p-4">
                {service.custom_icon_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.custom_icon_url}
                    alt={`${service.title} icon`}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <ServiceIcon icon={service.icon} size={36} />
                )}
              </div>
            </div>
          </div>

          {/* DESCRIPTION ZONE */}
          <div className="w-full space-y-2.5">
            <div className={`relative w-full ${showGuides ? "pt-3" : ""}`}>
              {showGuides && (
                <span
                  className={`absolute -top-1 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${CMS_ZONE_STYLES.emerald.tab}`}
                >
                  {labels.description}
                </span>
              )}
              <div
                className={`rounded-xl px-2.5 py-1.5 transition-all duration-200 ${
                  showGuides
                    ? `border-2 ${CMS_ZONE_STYLES.emerald.previewBorder} ${
                        activeZone === "description"
                          ? CMS_ZONE_STYLES.emerald.previewActive
                          : ""
                      }`
                    : ""
                }`}
              >
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                  {service.description}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary/85 group-hover:text-primary transition-colors">
              <Images size={13} />
              <span>
                {slides.length > 0
                  ? `${tapHint} (${slides.length})`
                  : tapHint}
              </span>
            </div>
          </div>
        </div>

        {/* BACK FACE: WORK PHOTO CAROUSEL */}
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl bg-card text-card-foreground border border-border shadow-2xl overflow-hidden flex flex-col">
          {/* Top bar */}
          <div className="shrink-0 flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/40">
            <span className="text-xs font-bold text-foreground truncate pr-2">
              {service.title}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw size={12} /> {backLabel}
            </button>
          </div>

          {/* Slideshow viewport */}
          <div className="relative flex-1 bg-muted/30 flex items-center justify-center overflow-hidden">
            {slides.length > 0 ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slides[safeIndex].url}
                  alt={`${service.title} example ${safeIndex + 1}`}
                  className="w-full h-full object-contain p-1.5 transition-opacity duration-300"
                />

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/85 hover:bg-background text-foreground shadow-md flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/85 hover:bg-background text-foreground shadow-md flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                    >
                      <ChevronRight size={16} />
                    </button>

                    <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background/80 backdrop-blur-xs">
                      {slides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSlideIndex(idx);
                          }}
                          aria-label={`Slide ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === safeIndex
                              ? "w-4 bg-primary"
                              : "w-1.5 bg-foreground/35 hover:bg-foreground/60"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
                <Images size={28} className="opacity-45" />
                <p className="text-xs font-semibold">{emptySlidesLabel}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServicesGridClient({
  services,
  tapHint,
  backLabel,
  emptySlidesLabel,
}: {
  services: ResolvedServiceCardData[];
  tapHint: string;
  backLabel: string;
  emptySlidesLabel: string;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-7 sm:gap-8 w-full">
      {services.map((svc) => (
        <ServiceFlipCard
          key={svc.id}
          service={svc}
          tapHint={tapHint}
          backLabel={backLabel}
          emptySlidesLabel={emptySlidesLabel}
        />
      ))}
    </div>
  );
}
