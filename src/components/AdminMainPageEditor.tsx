"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Save,
  RotateCcw,
  Loader2,
  ImageIcon,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient as createBrowserSupabase } from "@/utils/supabase/client";
import {
  ALLOWED_CTA_ROUTES,
  DEFAULT_MAIN_PAGE_CONTENT,
  getObjectPosition,
  type FocalPoint,
  type MainPageContent,
} from "@/lib/site-content";
import { prepareImageForUpload, type PreparedImage } from "@/lib/image-prep";
import { saveMainPageContentAction } from "@/actions/cms";
import { useStatusAlert } from "@/components/StatusAlert";
import { InfoViewProvider, InfoViewBox, useInfoView } from "./InfoView";

const FOCAL_OPTIONS: Array<{ value: FocalPoint; label: string }> = [
  { value: "top", label: "Top" },
  { value: "center", label: "Center" },
  { value: "bottom", label: "Bottom" },
];

export default function AdminMainPageEditor({
  initialContent,
}: {
  initialContent: MainPageContent;
}) {
  return (
    <InfoViewProvider
      defaultHint={{
        title: "Main Page Editor",
        text: "Hover over any field or control to see how it affects the live homepage.",
        tone: "default",
      }}
    >
      <AdminMainPageEditorInner initialContent={initialContent} />
    </InfoViewProvider>
  );
}

function AdminMainPageEditorInner({
  initialContent,
}: {
  initialContent: MainPageContent;
}) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const { bindInfo } = useInfoView();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialContent.title);
  const [subtitle, setSubtitle] = useState(initialContent.subtitle);
  const [ctaLabel, setCtaLabel] = useState(initialContent.cta_label);
  const [ctaHref, setCtaHref] = useState(initialContent.cta_href);
  const [bgImageUrl, setBgImageUrl] = useState(initialContent.bg_image_url);
  const [bgImagePath, setBgImagePath] = useState<string | null>(
    initialContent.bg_image_path,
  );
  const [focalPoint, setFocalPoint] = useState<FocalPoint>(
    initialContent.bg_focal_point,
  );
  const [overlayOpacity, setOverlayOpacity] = useState(
    initialContent.overlay_opacity,
  );
  const [seoTitle, setSeoTitle] = useState(initialContent.seo_title);
  const [seoDescription, setSeoDescription] = useState(
    initialContent.seo_description,
  );
  const [showSeo, setShowSeo] = useState(false);

  const [preparedImage, setPreparedImage] = useState<PreparedImage | null>(
    null,
  );
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync if server props refresh
  useEffect(() => {
    setTitle(initialContent.title);
    setSubtitle(initialContent.subtitle);
    setCtaLabel(initialContent.cta_label);
    setCtaHref(initialContent.cta_href);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setFocalPoint(initialContent.bg_focal_point);
    setOverlayOpacity(initialContent.overlay_opacity);
    setSeoTitle(initialContent.seo_title);
    setSeoDescription(initialContent.seo_description);
  }, [initialContent]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const activePreviewUrl = localPreviewUrl || bgImageUrl;
  const ctaRouteLabel =
    ALLOWED_CTA_ROUTES.find((r) => r.href === ctaHref)?.label || ctaHref;

  const hasChanges =
    Boolean(preparedImage) ||
    title !== initialContent.title ||
    subtitle !== initialContent.subtitle ||
    ctaLabel !== initialContent.cta_label ||
    ctaHref !== initialContent.cta_href ||
    bgImageUrl !== initialContent.bg_image_url ||
    bgImagePath !== initialContent.bg_image_path ||
    focalPoint !== initialContent.bg_focal_point ||
    overlayOpacity !== initialContent.overlay_opacity ||
    seoTitle !== initialContent.seo_title ||
    seoDescription !== initialContent.seo_description;

  const handleFilePicked = async (file?: File | null) => {
    if (!file) return;
    setIsPreparing(true);
    try {
      const prepared = await prepareImageForUpload(file, {
        maxDimension: 2880,
        quality: 0.9,
        recommendedMinWidth: 1920,
      });
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      const nextPreview = URL.createObjectURL(prepared.file);
      setPreparedImage(prepared);
      setLocalPreviewUrl(nextPreview);
    } catch (err: any) {
      showAlert({
        status: "error",
        title: "Image Not Accepted",
        message: err?.message || "Could not process this image.",
      });
    } finally {
      setIsPreparing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDiscardChanges = () => {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setPreparedImage(null);
    setTitle(initialContent.title);
    setSubtitle(initialContent.subtitle);
    setCtaLabel(initialContent.cta_label);
    setCtaHref(initialContent.cta_href);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setFocalPoint(initialContent.bg_focal_point);
    setOverlayOpacity(initialContent.overlay_opacity);
    setSeoTitle(initialContent.seo_title);
    setSeoDescription(initialContent.seo_description);
  };

  const handleResetDefaultBackground = () => {
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setPreparedImage(null);
    setBgImageUrl(DEFAULT_MAIN_PAGE_CONTENT.bg_image_url);
    setBgImagePath(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    let uploadedNewPath: string | null = null;
    const supabase = createBrowserSupabase();

    try {
      let nextBgUrl = bgImageUrl;
      let nextBgPath = bgImagePath;

      if (preparedImage) {
        const safeName = preparedImage.file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "-",
        );
        const filePath = `main/hero-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("site-media")
          .upload(filePath, preparedImage.file, {
            contentType: preparedImage.file.type,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            uploadError.message || "Failed to upload background image.",
          );
        }

        uploadedNewPath = filePath;
        const { data: publicUrlData } = supabase.storage
          .from("site-media")
          .getPublicUrl(filePath);

        nextBgUrl = publicUrlData.publicUrl;
        nextBgPath = filePath;
      }

      const result = await saveMainPageContentAction({
        title,
        subtitle,
        cta_label: ctaLabel,
        cta_href: ctaHref,
        bg_image_url: nextBgUrl,
        bg_image_path: nextBgPath,
        bg_focal_point: focalPoint,
        overlay_opacity: overlayOpacity,
        seo_title: seoTitle,
        seo_description: seoDescription,
      });

      if (result?.error) {
        // Roll back newly uploaded storage file if DB save failed
        if (uploadedNewPath) {
          await supabase.storage.from("site-media").remove([uploadedNewPath]);
        }
        showAlert({
          status: "error",
          title: "Save Failed",
          message: result.error,
        });
        return;
      }

      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl(null);
      setPreparedImage(null);
      setBgImageUrl(nextBgUrl);
      setBgImagePath(nextBgPath);

      showAlert({
        status: "success",
        title: "Main Page Published",
        message:
          "Your homepage headline, button, and background artwork are now live.",
        onClose: () => router.refresh(),
      });
    } catch (err: any) {
      if (uploadedNewPath) {
        await supabase.storage.from("site-media").remove([uploadedNewPath]);
      }
      showAlert({
        status: "error",
        title: "Upload Error",
        message: err?.message || "Something went wrong while saving.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col flex-1 min-h-0 gap-5 overflow-y-auto pr-1 pb-2"
    >
      {/* LIVE MINI-PREVIEW */}
      <div className="shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Live Homepage Preview
          </p>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Open Live Page <ExternalLink size={12} />
          </a>
        </div>

        <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-border bg-slate-950 shadow-sm flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activePreviewUrl}
            alt="Homepage preview"
            className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
            style={{ objectPosition: getObjectPosition(focalPoint) }}
          />
          <div
            className="absolute inset-0 transition-colors duration-200"
            style={{
              backgroundColor: `rgba(0, 0, 0, ${overlayOpacity / 100})`,
            }}
          />
          <div className="relative z-10 text-center px-6 flex flex-col items-center max-w-2xl">
            <h3 className="text-2xl sm:text-4xl font-extrabold text-white drop-shadow-xl font-serif tracking-tight mb-2">
              {title || DEFAULT_MAIN_PAGE_CONTENT.title}
            </h3>
            <p className="text-xs sm:text-base text-white/90 font-medium tracking-widest drop-shadow-md mb-4">
              {subtitle || DEFAULT_MAIN_PAGE_CONTENT.subtitle}
            </p>
            <span className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
              {ctaLabel || DEFAULT_MAIN_PAGE_CONTENT.cta_label}
            </span>
          </div>
        </div>
      </div>

      {/* 2-COLUMN EDITOR GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* LEFT: TEXT & BUTTON FIELDS */}
        <div className="space-y-4 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20">
          <h3 className="text-sm font-bold text-foreground border-b border-border pb-2.5">
            Hero Text & Button
          </h3>

          <div
            className="space-y-1.5"
            {...bindInfo({
              title: "Main Header",
              text: "The large centerpiece headline displayed in the middle of the homepage.",
              tone: "info",
            })}
          >
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              Main Header
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              placeholder="e.g. Liudmyla Romashchenko"
              className="bg-background border-input h-10 rounded-xl"
            />
          </div>

          <div
            className="space-y-1.5"
            {...bindInfo({
              title: "Sub-Header / Tagline",
              text: "Short line right underneath the main headline (e.g., Painter. Artist. Designer.).",
              tone: "info",
            })}
          >
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              Sub-Header
            </label>
            <Input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              maxLength={180}
              required
              placeholder="e.g. Painter. Artist. Designer."
              className="bg-background border-input h-10 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className="space-y-1.5"
              {...bindInfo({
                title: "Button Text",
                text: "Short call-to-action label shown on the main homepage button.",
                tone: "info",
              })}
            >
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                Button Text
              </label>
              <Input
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                maxLength={40}
                required
                placeholder="e.g. GET TO KNOW"
                className="bg-background border-input h-10 rounded-xl"
              />
            </div>

            <div
              className="space-y-1.5"
              {...bindInfo({
                title: "Button Link",
                text: "Which page opens when a visitor clicks the main button.",
                tone: "info",
              })}
            >
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                Button Opens Page
              </label>
              <Select
                value={ctaHref}
                onValueChange={(val) => val && setCtaHref(val)}
              >
                <SelectTrigger className="w-full h-10 rounded-xl bg-background font-medium text-foreground">
                  <SelectValue>{ctaRouteLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ALLOWED_CTA_ROUTES.map((route) => (
                    <SelectItem key={route.href} value={route.href}>
                      {route.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* COLLAPSIBLE OPTIONAL SEO BOX */}
          <div className="pt-2 border-t border-border/70">
            <button
              type="button"
              onClick={() => setShowSeo((prev) => !prev)}
              className="flex items-center justify-between w-full text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-1"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search size={13} /> Google Search (SEO) — Optional
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform ${showSeo ? "rotate-180" : ""}`}
              />
            </button>

            {showSeo && (
              <div className="mt-3 space-y-3 animate-in fade-in duration-150">
                <div
                  className="space-y-1.5"
                  {...bindInfo({
                    title: "Google Title Override",
                    text: "Optional browser tab & Google search title. Leave blank to auto-generate from your Main Header.",
                    tone: "info",
                  })}
                >
                  <label className="text-xs font-semibold text-muted-foreground block">
                    Search Title (leave blank for automatic)
                  </label>
                  <Input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    maxLength={70}
                    placeholder={`${title} — Luromart Studio`}
                    className="bg-background border-input h-9 rounded-xl text-sm"
                  />
                </div>
                <div
                  className="space-y-1.5"
                  {...bindInfo({
                    title: "Google Description",
                    text: "Short summary shown under your link in Google search results (aim for ~140–155 characters).",
                    tone: "info",
                  })}
                >
                  <label className="text-xs font-semibold text-muted-foreground block">
                    Search Description (leave blank for automatic)
                  </label>
                  <Textarea
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    maxLength={170}
                    placeholder="Original paintings, custom portraits, and art classes in Halifax, Nova Scotia."
                    className="bg-background border-input rounded-xl text-sm min-h-[76px]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: BACKGROUND ARTWORK UPLOAD + FRAMING + INFO VIEW */}
        <div className="space-y-4 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <h3 className="text-sm font-bold text-foreground">
              Background Artwork
            </h3>
            {(bgImagePath || preparedImage) && (
              <button
                type="button"
                onClick={handleResetDefaultBackground}
                className="text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                Use Default Photo
              </button>
            )}
          </div>

          {/* UPLOAD DROPZONE */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePicked(e.dataTransfer.files?.[0]);
            }}
            {...bindInfo({
              title: "High-Res Artwork Upload",
              text: "Upload your original high-res photo (2000px+ wide recommended). Auto-optimizes to crisp 2K/Retina WebP without losing brushwork.",
              tone: "info",
            })}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => handleFilePicked(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isPreparing || isSaving}
              className="w-full p-5 rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-background/60 hover:bg-muted/40 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60"
            >
              {isPreparing ? (
                <Loader2 size={24} className="animate-spin text-primary" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Upload size={20} />
                </div>
              )}
              <div>
                <p className="text-sm font-bold text-foreground">
                  {isPreparing
                    ? "Optimizing for Retina display..."
                    : "Click or drop a high-res photo"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  JPG, PNG, WebP, or AVIF • Auto-optimized up to 2880px (2K/3K
                  Retina)
                </p>
              </div>
            </button>
          </div>

          {/* RESOLUTION & QUALITY FEEDBACK BADGE */}
          {preparedImage && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                preparedImage.qualityTier === "low"
                  ? "bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-300"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
              }`}
            >
              {preparedImage.qualityTier === "low" ? (
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <p className="font-bold">
                  {preparedImage.qualityTier === "retina"
                    ? "2K / Retina Ready"
                    : preparedImage.qualityTier === "hd"
                      ? "HD Quality (Good)"
                      : "Low Resolution Warning"}
                  {" — "}
                  {preparedImage.width} × {preparedImage.height}px (
                  {preparedImage.sizeKb} KB WebP)
                </p>
                <p className="opacity-85">
                  {preparedImage.qualityTier === "low"
                    ? "This photo is under 1280px wide and may look soft on large displays. Upload a larger original if available."
                    : "Ready to publish. Click Save Changes below to replace the live background."}
                </p>
              </div>
            </div>
          )}

          {/* OVERLAY DARKNESS & FOCAL POINT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div
              className="space-y-2"
              {...bindInfo({
                title: "Background Tint Darkness",
                text: "Darkens the background photo slightly so the white headline always stays easy to read.",
                tone: "info",
              })}
            >
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold uppercase tracking-wider text-muted-foreground">
                  Overlay Tint
                </label>
                <span className="font-bold text-foreground">
                  {overlayOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={overlayOpacity}
                onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div
              className="space-y-1.5"
              {...bindInfo({
                title: "Image Alignment",
                text: "Controls which part of the painting stays centered on tall phones and wide desktop screens.",
                tone: "info",
              })}
            >
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <ImageIcon size={12} /> Crop Focus
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {FOCAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFocalPoint(opt.value)}
                    className={`h-9 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      focalPoint === opt.value
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-background text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <InfoViewBox />
        </div>
      </div>

      {/* ACTION BAR */}
      <div className="shrink-0 flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-border">
        <Button
          type="button"
          variant="outline"
          disabled={!hasChanges || isSaving}
          onClick={handleDiscardChanges}
          className="w-full sm:w-auto h-11 px-5 rounded-xl border-border hover:bg-muted text-foreground cursor-pointer"
        >
          <RotateCcw size={15} className="mr-2" /> Discard Changes
        </Button>
        <Button
          type="submit"
          disabled={!hasChanges || isSaving || isPreparing}
          className="w-full sm:w-auto h-11 px-7 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md cursor-pointer"
        >
          {isSaving ? (
            <Loader2 size={16} className="animate-spin mr-2" />
          ) : (
            <Save size={16} className="mr-2" />
          )}
          {isSaving ? "Publishing..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
