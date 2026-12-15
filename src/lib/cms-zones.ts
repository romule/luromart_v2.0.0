export type CmsZoneColor = "amber" | "sky" | "emerald" | "violet" | "rose";

export interface CmsZoneStyle {
  label: string;
  /** Folder-tab pill sitting on top of the preview box & input */
  tab: string;
  /** Border around the section in the miniature preview */
  previewBorder: string;
  /** Extra glow when the matching input is focused/hovered */
  previewActive: string;
  /** Border & focus ring on the form input wrapper */
  inputBox: string;
  /** Dot indicator */
  dot: string;
}

export const CMS_ZONE_STYLES: Record<CmsZoneColor, CmsZoneStyle> = {
  amber: {
    label: "Amber",
    tab: "bg-amber-500 text-slate-950 border-amber-400",
    previewBorder: "border-amber-400/90 bg-amber-500/10",
    previewActive:
      "ring-2 ring-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.45)]",
    inputBox:
      "border-amber-500/60 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-500/20",
    dot: "bg-amber-400",
  },
  sky: {
    label: "Sky",
    tab: "bg-sky-500 text-slate-950 border-sky-400",
    previewBorder: "border-sky-400/90 bg-sky-500/10",
    previewActive:
      "ring-2 ring-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.45)]",
    inputBox:
      "border-sky-500/60 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/20",
    dot: "bg-sky-400",
  },
  emerald: {
    label: "Emerald",
    tab: "bg-emerald-500 text-slate-950 border-emerald-400",
    previewBorder: "border-emerald-400/90 bg-emerald-500/10",
    previewActive:
      "ring-2 ring-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.45)]",
    inputBox:
      "border-emerald-500/60 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/20",
    dot: "bg-emerald-400",
  },
  violet: {
    label: "Violet",
    tab: "bg-violet-500 text-white border-violet-400",
    previewBorder: "border-violet-400/90",
    previewActive:
      "ring-2 ring-violet-400 shadow-[0_0_24px_rgba(167,139,250,0.45)]",
    inputBox:
      "border-violet-500/60 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-500/20",
    dot: "bg-violet-400",
  },
  rose: {
    label: "Rose",
    tab: "bg-rose-500 text-white border-rose-400",
    previewBorder: "border-rose-400/90 bg-rose-500/10",
    previewActive:
      "ring-2 ring-rose-400 shadow-[0_0_20px_rgba(251,113,133,0.45)]",
    inputBox:
      "border-rose-500/60 focus-within:border-rose-400 focus-within:ring-2 focus-within:ring-rose-500/20",
    dot: "bg-rose-400",
  },
};
