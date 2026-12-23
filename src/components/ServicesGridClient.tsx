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
  GraduationCap,
  School,
  Gift,
  Heart,
  Sparkles,
  Star,
  Sun,
  Moon,
  Flower2,
  Leaf,
  Trees,
  Camera,
  Scissors,
  Ruler,
  Compass,
  Layers,
  Shapes,
  Wand2,
  Crown,
  Gem,
  Feather,
  Lamp,
  Home,
  Users,
  User,
  Baby,
  Smile,
  Music,
  Coffee,
  Award,
  Medal,
  Trophy,
  Globe,
  MapPin,
  Calendar,
  Clock,
  Mail,
  MessageCircle,
  ShoppingBag,
  Tag,
  Package,
  Truck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Images,
  type LucideIcon,
} from "lucide-react";
import type { ServiceSlideImage } from "@/lib/site-content";
import { CMS_ZONE_STYLES } from "@/lib/cms-zones";

export type ServiceCardZoneKey = "title" | "icon" | "description";

export interface ServiceIconMeta {
  id: string;
  label: string;
  tags: string[];
  Icon: LucideIcon;
}

export const SERVICE_ICON_CATALOG: ServiceIconMeta[] = [
  // Default 8 quick-pick art icons
  { id: "paintbrush", label: "Paintbrush", tags: ["art", "paint", "painting", "brush", "живопис", "пензель"], Icon: Paintbrush },
  { id: "pentool", label: "Illustration Pen", tags: ["art", "illustration", "draw", "pen", "design", "ілюстрація", "перо"], Icon: PenTool },
  { id: "palette", label: "Color Palette", tags: ["art", "paint", "color", "palette", "studio", "палітра", "фарби"], Icon: Palette },
  { id: "frame", label: "Picture Frame", tags: ["art", "frame", "portrait", "wall", "decor", "рамка", "картина"], Icon: Frame },
  { id: "book", label: "Book Illustration", tags: ["book", "story", "children", "illustration", "read", "книга", "казка"], Icon: BookOpen },
  { id: "pencil", label: "Sketch Pencil", tags: ["draw", "sketch", "pencil", "art", "drawing", "олівець", "ескіз"], Icon: Pencil },
  { id: "brush", label: "Fine Brush", tags: ["art", "brush", "paint", "watercolor", "oil", "пензлик", "акварель"], Icon: Brush },
  { id: "canvas", label: "Canvas Artwork", tags: ["art", "canvas", "picture", "photo", "gallery", "полотно", "галерея"], Icon: ImageIcon },

  // School, Classes & People
  { id: "graduation", label: "Art Classes", tags: ["school", "class", "lesson", "learn", "teacher", "study", "школа", "уроки", "навчання"], Icon: GraduationCap },
  { id: "school", label: "School Studio", tags: ["school", "academy", "studio", "building", "школа", "студія"], Icon: School },
  { id: "users", label: "Family / Group", tags: ["family", "group", "portrait", "people", "class", "сім'я", "група", "портрет"], Icon: Users },
  { id: "user", label: "Portrait", tags: ["portrait", "person", "individual", "face", "портрет", "індивідуально"], Icon: User },
  { id: "baby", label: "Kids Art", tags: ["kids", "child", "children", "baby", "діти", "дитячий"], Icon: Baby },
  { id: "smile", label: "Fun & Creative", tags: ["kids", "happy", "smile", "fun", "радість", "діти"], Icon: Smile },

  // Gifts, Events & Special
  { id: "gift", label: "Gift", tags: ["gift", "present", "birthday", "holiday", "подарунок", "свято"], Icon: Gift },
  { id: "heart", label: "Love & Wedding", tags: ["heart", "love", "wedding", "anniversary", "gift", "серце", "весілля"], Icon: Heart },
  { id: "sparkles", label: "Custom Magic", tags: ["magic", "custom", "special", "creative", "sparkles", "магія", "ідея"], Icon: Sparkles },
  { id: "star", label: "Featured", tags: ["star", "best", "top", "special", "зірка"], Icon: Star },
  { id: "crown", label: "Premium", tags: ["crown", "vip", "royal", "premium", "корона"], Icon: Crown },
  { id: "gem", label: "Fine Art", tags: ["gem", "jewel", "luxury", "unique", "ексклюзив"], Icon: Gem },

  // Tools, Craft & Design
  { id: "scissors", label: "Craft & Collage", tags: ["craft", "scissors", "cut", "paper", "handmade", "ножиці", "ручна робота"], Icon: Scissors },
  { id: "ruler", label: "Custom Size", tags: ["size", "ruler", "measure", "custom", "розмір"], Icon: Ruler },
  { id: "compass", label: "Architecture / Draft", tags: ["compass", "design", "draft", "geometry", "дизайн"], Icon: Compass },
  { id: "layers", label: "Mixed Media", tags: ["layers", "texture", "oil", "acrylic", "шари"], Icon: Layers },
  { id: "shapes", label: "Abstract Art", tags: ["shapes", "abstract", "modern", "geometry", "абстракція"], Icon: Shapes },
  { id: "wand", label: "Imagination", tags: ["wand", "fantasy", "magic", "illustration", "фантазія"], Icon: Wand2 },
  { id: "feather", label: "Calligraphy", tags: ["feather", "ink", "calligraphy", "light", "перо", "каліграфія"], Icon: Feather },
  { id: "camera", label: "Photo to Painting", tags: ["camera", "photo", "portrait", "reference", "фото", "портрет"], Icon: Camera },

  // Nature, Home & Lifestyle
  { id: "flower", label: "Floral", tags: ["flower", "floral", "nature", "botanical", "garden", "квіти", "природа"], Icon: Flower2 },
  { id: "leaf", label: "Botanical", tags: ["leaf", "nature", "eco", "plant", "листя", "природа"], Icon: Leaf },
  { id: "trees", label: "Landscape", tags: ["tree", "trees", "landscape", "forest", "nature", "пейзаж", "ліс"], Icon: Trees },
  { id: "sun", label: "Bright & Warm", tags: ["sun", "light", "summer", "warm", "сонце", "літо"], Icon: Sun },
  { id: "moon", label: "Night & Dreams", tags: ["moon", "night", "dream", "fantasy", "місяць", "ніч"], Icon: Moon },
  { id: "home", label: "Home Decor", tags: ["home", "interior", "decor", "wall", "house", "дім", "інтер'єр"], Icon: Home },
  { id: "lamp", label: "Interior Light", tags: ["lamp", "interior", "decor", "cozy", "інтер'єр"], Icon: Lamp },
  { id: "music", label: "Music & Art", tags: ["music", "sound", "creative", "музика"], Icon: Music },
  { id: "coffee", label: "Art & Coffee", tags: ["coffee", "workshop", "relax", "party", "кава", "майстер-клас"], Icon: Coffee },

  // Exhibitions, Orders & Delivery
  { id: "award", label: "Exhibition", tags: ["award", "exhibition", "certificate", "виставка"], Icon: Award },
  { id: "medal", label: "Masterclass", tags: ["medal", "master", "pro", "майстер"], Icon: Medal },
  { id: "trophy", label: "Competition", tags: ["trophy", "win", "contest", "конкурс"], Icon: Trophy },
  { id: "globe", label: "Worldwide", tags: ["globe", "world", "international", "shipping", "світ", "доставка"], Icon: Globe },
  { id: "mappin", label: "Local Studio", tags: ["map", "location", "studio", "halifax", "локація"], Icon: MapPin },
  { id: "calendar", label: "Schedule", tags: ["calendar", "date", "booking", "schedule", "розклад"], Icon: Calendar },
  { id: "clock", label: "Time & Sessions", tags: ["clock", "time", "hours", "час"], Icon: Clock },
  { id: "mail", label: "Inquiry", tags: ["mail", "email", "contact", "пошта"], Icon: Mail },
  { id: "message", label: "Consultation", tags: ["message", "chat", "talk", "consult", "консультація"], Icon: MessageCircle },
  { id: "bag", label: "Shop & Prints", tags: ["shop", "store", "buy", "prints", "магазин"], Icon: ShoppingBag },
  { id: "tag", label: "Pricing", tags: ["tag", "price", "offer", "ціна"], Icon: Tag },
  { id: "package", label: "Art Kits", tags: ["package", "box", "kit", "paint by numbers", "набір"], Icon: Package },
  { id: "truck", label: "Delivery", tags: ["truck", "delivery", "shipping", "доставка"], Icon: Truck },
  { id: "check", label: "Guaranteed", tags: ["check", "quality", "verified", "якість"], Icon: CheckCircle2 },
];

export const DEFAULT_QUICK_ICON_IDS = [
  "paintbrush",
  "pentool",
  "palette",
  "frame",
  "book",
  "pencil",
  "brush",
  "canvas",
];

const ICON_MAP = new Map<string, LucideIcon>(
  SERVICE_ICON_CATALOG.map((item) => [item.id, item.Icon]),
);

export function ServiceIcon({
  icon,
  size = 36,
  className = "",
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  const IconComp = ICON_MAP.get(icon) || Paintbrush;
  return <IconComp size={size} className={className} />;
}

export interface ResolvedServiceCardData {
  id: string;
  icon: string;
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
              <div className="w-20 h-20 rounded-full bg-primary/12 text-primary border border-primary/20 flex items-center justify-center shadow-inner transition-transform duration-300 group-hover:scale-110">
                <ServiceIcon icon={service.icon} size={36} />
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
