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
  ExternalLink,
  ChevronDown,
  Search,
  Eye,
  EyeOff,
  Languages,
  Home,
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
  type MainPageLocalizedFields,
} from "@/lib/site-content";
import {
  prepareImageForUpload,
  type PreparedImage,
} from "@/lib/image-prep";
import { CMS_ZONE_STYLES } from "@/lib/cms-zones";
import { saveMainPageContentAction } from "@/actions/cms";
// import { translateMainPageFieldsAction } from "@/actions/ai"; // AI disabled for now
import { translateFieldsAction } from "@/actions/translate";
import { useStatusAlert } from "@/components/StatusAlert";
// import AiMagicButton from "@/components/AiMagicButton"; // AI disabled for now
import { useLocale } from "@/components/LocaleProvider";
import {
  PUBLIC_LOCALES,
  PUBLIC_LOCALE_META,
  type PublicLocale,
} from "@/i18n/config";
import { InfoViewProvider, InfoViewBox, useInfoView } from "./InfoView";

type MainZoneKey = "title" | "subtitle" | "cta";

export default function AdminMainPageEditor({
  initialContent,
}: {
  initialContent: MainPageContent;
}) {
  const { tAdmin } = useLocale();

  return (
    <InfoViewProvider
      defaultHint={{
        title: tAdmin.mainEditor.defaultHintTitle,
        text: tAdmin.mainEditor.defaultHintText,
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
  const { tAdmin, adminLocale } = useLocale();
  const m = tAdmin.mainEditor;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAIN_ZONES = {
    title: { name: m.mainHeader, style: CMS_ZONE_STYLES.amber },
    subtitle: { name: m.subHeader, style: CMS_ZONE_STYLES.sky },
    cta: { name: m.button, style: CMS_ZONE_STYLES.emerald },
  } as const;

  const FOCAL_OPTIONS: Array<{ value: FocalPoint; label: string }> = [
    { value: "top", label: m.top },
    { value: "center", label: m.center },
    { value: "bottom", label: m.bottom },
  ];

  const [editLocale, setEditLocale] = useState<PublicLocale>("en");
  const [translations, setTranslations] = useState<
    Record<PublicLocale, MainPageLocalizedFields>
  >(initialContent.translations);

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
  const [showSeo, setShowSeo] = useState(false);

  // Visual guide state
  const [showGuides, setShowGuides] = useState(true);
  const [activeZone, setActiveZone] = useState<MainZoneKey | null>(null);

  const [preparedImage, setPreparedImage] = useState<PreparedImage | null>(
    null,
  );
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setFocalPoint(initialContent.bg_focal_point);
    setOverlayOpacity(initialContent.overlay_opacity);
  }, [initialContent]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const currentFields = translations[editLocale];
  const enFields = translations.en;

  const updateField = (key: keyof MainPageLocalizedFields, value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [editLocale]: {
        ...prev[editLocale],
        [key]: value,
      },
    }));
  };

  const activePreviewUrl = localPreviewUrl || bgImageUrl;
  const ctaRouteLabel =
    ALLOWED_CTA_ROUTES.find((r) => r.href === ctaHref)?.label || ctaHref;

  const hasChanges =
    Boolean(preparedImage) ||
    JSON.stringify(translations) !==
      JSON.stringify(initialContent.translations) ||
    ctaHref !== initialContent.cta_href ||
    bgImageUrl !== initialContent.bg_image_url ||
    bgImagePath !== initialContent.bg_image_path ||
    focalPoint !== initialContent.bg_focal_point ||
    overlayOpacity !== initialContent.overlay_opacity;

  /* AI Auto-Translate disabled for now
  const handleAutoTranslateAll = async () => {
    if (isTranslating) return;
    if (!currentFields.title.trim() && !currentFields.subtitle.trim()) {
      showAlert({
        status: "error",
        title: "Nothing to Translate",
        message: "Type at least a Main Header or Sub-Header in the current tab first.",
      });
      return;
    }

    setIsTranslating(true);
    const res = await translateMainPageFieldsAction({
      sourceLocale: editLocale,
      fields: currentFields,
    });
    setIsTranslating(false);

    if (res.error || !res.translations) {
      showAlert({
        status: "error",
        title: "Auto-Translate Failed",
        message: res.error || "Could not translate fields.",
      });
      return;
    }

    setTranslations(res.translations);
  };
  */

  const handleAutoTranslateAll = async () => {
    if (isTranslating) return;
    if (
      !currentFields.title.trim() &&
      !currentFields.subtitle.trim() &&
      !currentFields.cta_label.trim()
    ) {
      showAlert({
        status: "error",
        title: adminLocale === "uk" ? "Немає тексту" : "Nothing to Translate",
        message:
          adminLocale === "uk"
            ? "Спочатку введіть хоча б заголовок або підзаголовок у поточній вкладці."
            : "Type at least a Main Header or Sub-Header in the current tab first.",
      });
      return;
    }

    setIsTranslating(true);
    const res = await translateFieldsAction(editLocale, currentFields);
    setIsTranslating(false);

    if (res.error || !res.translations) {
      showAlert({
        status: "error",
        title:
          adminLocale === "uk" ? "Помилка перекладу" : "Auto-Translate Failed",
        message: res.error || "Could not translate fields.",
      });
      return;
    }

    setTranslations(res.translations);
    showAlert({
      status: "success",
      title:
        adminLocale === "uk"
          ? "Перекладено на всі 4 мови"
          : "Translated to All 4 Languages",
      message:
        adminLocale === "uk"
          ? "Вкладки EN, UA, PL та RU заповнено. Перевірте їх і натисніть «Зберегти зміни»."
          : "EN, UA, PL, and RU tabs have been filled. Review them and click Save Changes to publish.",
    });
  };

  const handleFilePicked = async (file?: File | null) => {
    if (!file) return;
    setIsPreparing(true);
    try {
      const prepared = await prepareImageForUpload(file, {
        maxDimension: 2880,
        quality: 0.9,
        recommendedMinWidth: 1920,
        minWidth: 1600,
        minHeight: 900,
        requireLandscape: true,
      });
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      const nextPreview = URL.createObjectURL(prepared.file);
      setPreparedImage(prepared);
      setLocalPreviewUrl(nextPreview);
    } catch (err: any) {
      showAlert({
        status: "error",
        title: m.imageRejectedTitle,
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
    setTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setFocalPoint(initialContent.bg_focal_point);
    setOverlayOpacity(initialContent.overlay_opacity);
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
        ...translations.en,
        cta_href: ctaHref,
        bg_image_url: nextBgUrl,
        bg_image_path: nextBgPath,
        bg_focal_point: focalPoint,
        overlay_opacity: overlayOpacity,
        translations,
      });

      if (result?.error) {
        if (uploadedNewPath) {
          await supabase.storage.from("site-media").remove([uploadedNewPath]);
        }
        showAlert({
          status: "error",
          title: m.saveFailedTitle,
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
        title: m.publishedTitle,
        message: m.publishedMsg,
        onClose: () => router.refresh(),
      });
    } catch (err: any) {
      if (uploadedNewPath) {
        await supabase.storage.from("site-media").remove([uploadedNewPath]);
      }
      showAlert({
        status: "error",
        title: m.uploadErrorTitle,
        message: err?.message || "Something went wrong while saving.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col flex-1 min-h-0 gap-5"
    >
      {/* TOP HEADER BAR WITH ACTION BUTTONS */}
      <div className="shrink-0 flex flex-wrap items-center justify-between pb-4 border-b border-border gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-primary">
            <Home size={16} className="shrink-0" />
          </span>
          <div>
            <h2 className="font-bold text-xl text-foreground leading-tight">
              {tAdmin.websitePages.main}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {tAdmin.websitePages.publicRoute}{" "}
              <code className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                /
              </code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={!hasChanges || isSaving}
            onClick={handleDiscardChanges}
            className="h-9 px-4 rounded-xl border-border hover:bg-muted text-foreground text-xs sm:text-sm cursor-pointer"
          >
            <RotateCcw size={14} className="mr-1.5" />{" "}
            {tAdmin.common.discardChanges}
          </Button>
          <Button
            type="submit"
            disabled={!hasChanges || isSaving || isPreparing}
            className="h-9 px-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs sm:text-sm shadow-sm cursor-pointer"
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin mr-1.5" />
            ) : (
              <Save size={14} className="mr-1.5" />
            )}
            {isSaving ? tAdmin.common.publishing : tAdmin.common.saveChanges}
          </Button>
        </div>
      </div>

      {/* SCROLLABLE EDITOR BODY */}
      <div className="flex flex-col flex-1 min-h-0 gap-5 overflow-y-auto pr-1 pb-2">
      {/* LIVE MINI-PREVIEW */}
      <div className="shrink-0 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {m.livePreview} ({PUBLIC_LOCALE_META[editLocale].short})
            </p>
            <button
              type="button"
              onClick={() => setShowGuides((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                showGuides
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-muted text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {showGuides ? <Eye size={12} /> : <EyeOff size={12} />}
              {showGuides
                ? tAdmin.common.colorGuidesOn
                : tAdmin.common.colorGuidesOff}
            </button>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {tAdmin.common.openLivePage} <ExternalLink size={12} />
          </a>
        </div>

        <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-border bg-slate-950 shadow-sm flex items-center justify-center">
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

          <div className="relative z-10 text-center px-6 flex flex-col items-center max-w-2xl gap-4">
            {/* MAIN HEADER PREVIEW ZONE */}
            <div className="relative pt-3">
              {showGuides && (
                <span
                  className={`absolute -top-1.5 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.title.style.tab}`}
                >
                  {MAIN_ZONES.title.name}
                </span>
              )}
              <div
                className={`rounded-xl px-3 py-1 transition-all duration-200 ${
                  showGuides
                    ? `border-2 ${MAIN_ZONES.title.style.previewBorder} ${
                        activeZone === "title"
                          ? MAIN_ZONES.title.style.previewActive
                          : ""
                      }`
                    : ""
                }`}
              >
                <h3 className="text-2xl sm:text-4xl font-extrabold text-white drop-shadow-xl font-serif tracking-tight">
                  {currentFields.title ||
                    enFields.title ||
                    DEFAULT_MAIN_PAGE_CONTENT.title}
                </h3>
              </div>
            </div>

            {/* SUB-HEADER PREVIEW ZONE */}
            <div className="relative pt-3">
              {showGuides && (
                <span
                  className={`absolute -top-1.5 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.subtitle.style.tab}`}
                >
                  {MAIN_ZONES.subtitle.name}
                </span>
              )}
              <div
                className={`rounded-xl px-3 py-1 transition-all duration-200 ${
                  showGuides
                    ? `border-2 ${MAIN_ZONES.subtitle.style.previewBorder} ${
                        activeZone === "subtitle"
                          ? MAIN_ZONES.subtitle.style.previewActive
                          : ""
                      }`
                    : ""
                }`}
              >
                <p className="text-xs sm:text-base text-white/90 font-medium tracking-widest drop-shadow-md">
                  {currentFields.subtitle ||
                    enFields.subtitle ||
                    DEFAULT_MAIN_PAGE_CONTENT.subtitle}
                </p>
              </div>
            </div>

            {/* CTA BUTTON PREVIEW ZONE */}
            <div className="relative pt-3">
              {showGuides && (
                <span
                  className={`absolute -top-1.5 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.cta.style.tab}`}
                >
                  {MAIN_ZONES.cta.name}
                </span>
              )}
              <div
                className={`rounded-xl p-1.5 transition-all duration-200 ${
                  showGuides
                    ? `border-2 ${MAIN_ZONES.cta.style.previewBorder} ${
                        activeZone === "cta"
                          ? MAIN_ZONES.cta.style.previewActive
                          : ""
                      }`
                    : ""
                }`}
              >
                <span className="inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-lg">
                  {currentFields.cta_label ||
                    enFields.cta_label ||
                    DEFAULT_MAIN_PAGE_CONTENT.cta_label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2-COLUMN EDITOR GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        {/* LEFT: TEXT & BUTTON FIELDS */}
        <div className="space-y-5 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20">
          {/* CONTENT LANGUAGE TABS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-border pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {m.contentLanguage}
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-background border border-border p-1">
              {PUBLIC_LOCALES.map((loc) => {
                const isFilled = Boolean(translations[loc].title.trim());
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setEditLocale(loc)}
                    className={`relative px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                      editLocale === loc
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>{PUBLIC_LOCALE_META[loc].short}</span>
                    {!isFilled && loc !== "en" && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-amber-400"
                        title={m.notTranslatedTooltip}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isTranslating}
              onClick={handleAutoTranslateAll}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/12 hover:bg-primary/20 border border-primary/25 text-primary text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isTranslating ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Languages size={13} />
              )}
              {isTranslating
                ? adminLocale === "uk"
                  ? "Перекладаю..."
                  : "Translating..."
                : adminLocale === "uk"
                  ? `Перекласти з ${PUBLIC_LOCALE_META[editLocale].short}`
                  : `Auto-Translate from ${PUBLIC_LOCALE_META[editLocale].short}`}
            </button>
          </div>

          {/* MAIN HEADER INPUT (AMBER) */}
          <div
            className="flex flex-col"
            onMouseEnter={() => setActiveZone("title")}
            onMouseLeave={() => setActiveZone(null)}
            onFocus={() => setActiveZone("title")}
            onBlur={() => setActiveZone(null)}
          >
            <div className="flex items-end pl-3">
              <span
                className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.title.style.tab}`}
              >
                {MAIN_ZONES.title.name} ({PUBLIC_LOCALE_META[editLocale].short})
              </span>
            </div>
            <div
              className={`rounded-xl rounded-tl-none border-2 bg-background p-2 flex items-center gap-1.5 transition-all ${MAIN_ZONES.title.style.inputBox}`}
              {...bindInfo({
                title: m.mainHeader,
                text: m.mainHeaderHint,
                tone: "info",
              })}
            >
              <Input
                value={currentFields.title}
                onChange={(e) => updateField("title", e.target.value)}
                maxLength={100}
                required={editLocale === "en"}
                placeholder={
                  editLocale === "en"
                    ? "e.g. Liudmyla Romashchenko"
                    : enFields.title
                }
                className="border-0 shadow-none focus-visible:ring-0 h-9 bg-transparent px-2 flex-1"
              />
              {/* AI Magic Button disabled for now
              <AiMagicButton
                fieldKey="main.title"
                targetLocale={editLocale}
                currentValue={currentFields.title}
                extraContext={`Sub-header: ${currentFields.subtitle || enFields.subtitle}`}
                onSelect={(val) => updateField("title", val)}
              />
              */}
            </div>
          </div>

          {/* SUB-HEADER INPUT (SKY) */}
          <div
            className="flex flex-col"
            onMouseEnter={() => setActiveZone("subtitle")}
            onMouseLeave={() => setActiveZone(null)}
            onFocus={() => setActiveZone("subtitle")}
            onBlur={() => setActiveZone(null)}
          >
            <div className="flex items-end pl-3">
              <span
                className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.subtitle.style.tab}`}
              >
                {MAIN_ZONES.subtitle.name} (
                {PUBLIC_LOCALE_META[editLocale].short})
              </span>
            </div>
            <div
              className={`rounded-xl rounded-tl-none border-2 bg-background p-2 flex items-center gap-1.5 transition-all ${MAIN_ZONES.subtitle.style.inputBox}`}
              {...bindInfo({
                title: m.subHeader,
                text: m.subHeaderHint,
                tone: "info",
              })}
            >
              <Input
                value={currentFields.subtitle}
                onChange={(e) => updateField("subtitle", e.target.value)}
                maxLength={180}
                required={editLocale === "en"}
                placeholder={
                  editLocale === "en"
                    ? "e.g. Painter. Artist. Designer."
                    : enFields.subtitle
                }
                className="border-0 shadow-none focus-visible:ring-0 h-9 bg-transparent px-2 flex-1"
              />
              {/* AI Magic Button disabled for now
              <AiMagicButton
                fieldKey="main.subtitle"
                targetLocale={editLocale}
                currentValue={currentFields.subtitle}
                extraContext={`Main header: ${currentFields.title || enFields.title}`}
                onSelect={(val) => updateField("subtitle", val)}
              />
              */}
            </div>
          </div>

          {/* BUTTON TEXT & LINK (EMERALD) */}
          <div
            className="flex flex-col"
            onMouseEnter={() => setActiveZone("cta")}
            onMouseLeave={() => setActiveZone(null)}
            onFocus={() => setActiveZone("cta")}
            onBlur={() => setActiveZone(null)}
          >
            <div className="flex items-end pl-3">
              <span
                className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${MAIN_ZONES.cta.style.tab}`}
              >
                {MAIN_ZONES.cta.name} ({PUBLIC_LOCALE_META[editLocale].short})
              </span>
            </div>
            <div
              className={`rounded-xl rounded-tl-none border-2 bg-background p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 transition-all ${MAIN_ZONES.cta.style.inputBox}`}
            >
              <div
                className="space-y-1"
                {...bindInfo({
                  title: m.buttonLabel,
                  text: m.buttonLabelHint,
                  tone: "info",
                })}
              >
                <label className="text-[11px] font-semibold text-muted-foreground block">
                  {m.buttonLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  <Input
                    value={currentFields.cta_label}
                    onChange={(e) => updateField("cta_label", e.target.value)}
                    maxLength={40}
                    required={editLocale === "en"}
                    placeholder={
                      editLocale === "en"
                        ? "e.g. GET TO KNOW"
                        : enFields.cta_label
                    }
                    className="bg-muted/30 border-border h-9 rounded-lg flex-1"
                  />
                  {/* AI Magic Button disabled for now
                  <AiMagicButton
                    fieldKey="main.cta_label"
                    targetLocale={editLocale}
                    currentValue={currentFields.cta_label}
                    extraContext={`Opens page: ${ctaRouteLabel}`}
                    onSelect={(val) => updateField("cta_label", val)}
                  />
                  */}
                </div>
              </div>

              <div
                className="space-y-1"
                {...bindInfo({
                  title: m.opensPage,
                  text: m.opensPageHint,
                  tone: "info",
                })}
              >
                <label className="text-[11px] font-semibold text-muted-foreground block">
                  {m.opensPage}
                </label>
                <Select
                  value={ctaHref}
                  onValueChange={(val) => val && setCtaHref(val)}
                >
                  <SelectTrigger className="w-full h-9 rounded-lg bg-muted/30 font-medium text-foreground">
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
          </div>

          {/* COLLAPSIBLE OPTIONAL SEO BOX */}
          <div className="pt-2 border-t border-border/70">
            <button
              type="button"
              onClick={() => setShowSeo((prev) => !prev)}
              className="flex items-center justify-between w-full text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-1"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search size={13} /> {m.seoToggle} —{" "}
                {PUBLIC_LOCALE_META[editLocale].short}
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
                    title: m.seoToggle,
                    text: m.seoTitleHint,
                    tone: "info",
                  })}
                >
                  <label className="text-xs font-semibold text-muted-foreground block">
                    {m.seoTitle}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={currentFields.seo_title}
                      onChange={(e) => updateField("seo_title", e.target.value)}
                      maxLength={70}
                      placeholder={`${currentFields.title || enFields.title} — Luromart Studio`}
                      className="bg-background border-input h-9 rounded-xl text-sm flex-1"
                    />
                    {/* AI Magic Button disabled for now
                    <AiMagicButton
                      fieldKey="main.seo_title"
                      targetLocale={editLocale}
                      currentValue={currentFields.seo_title}
                      extraContext={`Main header: ${currentFields.title || enFields.title}, Sub-header: ${currentFields.subtitle || enFields.subtitle}`}
                      onSelect={(val) => updateField("seo_title", val)}
                    />
                    */}
                  </div>
                </div>
                <div
                  className="space-y-1.5"
                  {...bindInfo({
                    title: m.seoToggle,
                    text: m.seoDescHint,
                    tone: "info",
                  })}
                >
                  <label className="text-xs font-semibold text-muted-foreground block">
                    {m.seoDesc}
                  </label>
                  <div className="flex items-start gap-1.5">
                    <Textarea
                      value={currentFields.seo_description}
                      onChange={(e) =>
                        updateField("seo_description", e.target.value)
                      }
                      maxLength={170}
                      placeholder="Original paintings, custom portraits, and art classes in Halifax, Nova Scotia."
                      className="bg-background border-input rounded-xl text-sm min-h-[76px] flex-1"
                    />
                    {/* AI Magic Button disabled for now
                    <AiMagicButton
                      fieldKey="main.seo_description"
                      targetLocale={editLocale}
                      currentValue={currentFields.seo_description}
                      extraContext={`Main header: ${currentFields.title || enFields.title}, Sub-header: ${currentFields.subtitle || enFields.subtitle}`}
                      onSelect={(val) => updateField("seo_description", val)}
                    />
                    */}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: BACKGROUND ARTWORK UPLOAD + FRAMING */}
        <div className="space-y-5 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20 flex flex-col">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <h3 className="text-sm font-bold text-foreground">
              {m.backgroundArtwork}
            </h3>
            {(bgImagePath || preparedImage) && (
              <button
                type="button"
                onClick={handleResetDefaultBackground}
                className="text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                {m.useDefaultPhoto}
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
              title: m.backgroundArtwork,
              text: m.uploadHint,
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
                  {isPreparing ? m.uploadChecking : m.uploadTitle}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {m.uploadSubtitle}
                </p>
              </div>
            </button>
          </div>

          {preparedImage && (
            <div className="p-3 rounded-xl border text-xs flex items-start gap-2.5 bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">
                  {preparedImage.qualityTier === "retina"
                    ? m.retinaReady
                    : m.hdQuality}
                  {" — "}
                  {preparedImage.width} × {preparedImage.height}px (
                  {preparedImage.sizeKb} KB WebP)
                </p>
                <p className="opacity-85">{m.passedCheck}</p>
              </div>
            </div>
          )}

          {/* OVERLAY DARKNESS & FOCAL POINT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div
              className="space-y-2"
              {...bindInfo({
                title: m.overlayTint,
                text: m.overlayTintHint,
                tone: "info",
              })}
            >
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold uppercase tracking-wider text-muted-foreground">
                  {m.overlayTint}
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
                title: m.cropFocus,
                text: m.cropFocusHint,
                tone: "info",
              })}
            >
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <ImageIcon size={12} /> {m.cropFocus}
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

          <div className="mt-auto">
            <InfoViewBox />
          </div>
        </div>
      </div>

      </div>
    </form>
  );
}
