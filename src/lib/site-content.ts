export type FocalPoint = "top" | "center" | "bottom";

export interface MainPageContent {
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  bg_image_url: string;
  bg_image_path: string | null;
  bg_focal_point: FocalPoint;
  overlay_opacity: number;
  seo_title: string;
  seo_description: string;
}

export const ALLOWED_CTA_ROUTES = [
  { href: "/about", label: "About Me (/about)" },
  { href: "/services", label: "My Services (/services)" },
  { href: "/portfolio", label: "My Works (/portfolio)" },
  { href: "/contacts", label: "Contacts (/contacts)" },
] as const;

export const DEFAULT_MAIN_PAGE_CONTENT: MainPageContent = {
  title: "Liudmyla Romashchenko",
  subtitle: "Painter. Artist. Designer.",
  cta_label: "GET TO KNOW",
  cta_href: "/about",
  bg_image_url:
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=2000&auto=format&fit=crop",
  bg_image_path: null,
  bg_focal_point: "center",
  overlay_opacity: 40,
  seo_title: "",
  seo_description: "",
};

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

  return {
    title:
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : DEFAULT_MAIN_PAGE_CONTENT.title,
    subtitle:
      typeof data.subtitle === "string" && data.subtitle.trim()
        ? data.subtitle.trim()
        : DEFAULT_MAIN_PAGE_CONTENT.subtitle,
    cta_label:
      typeof data.cta_label === "string" && data.cta_label.trim()
        ? data.cta_label.trim()
        : DEFAULT_MAIN_PAGE_CONTENT.cta_label,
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
    seo_title: typeof data.seo_title === "string" ? data.seo_title.trim() : "",
    seo_description:
      typeof data.seo_description === "string"
        ? data.seo_description.trim()
        : "",
  };
}

export function getObjectPosition(focal: FocalPoint): string {
  if (focal === "top") return "center top";
  if (focal === "bottom") return "center bottom";
  return "center center";
}
