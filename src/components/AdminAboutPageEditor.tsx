"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Save,
  RotateCcw,
  Loader2,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  Search,
  Eye,
  EyeOff,
  Languages,
  UserRound,
  Trash2,
  ImageIcon,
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
  DEFAULT_ABOUT_PAGE_CONTENT,
  type AboutPageContent,
  type AboutPageLocalizedFields,
} from "@/lib/site-content";
import {
  prepareImageForUpload,
  type PreparedImage,
} from "@/lib/image-prep";
import { CMS_ZONE_STYLES } from "@/lib/cms-zones";
import { saveAboutPageContentAction } from "@/actions/cms";
import { translateFieldsAction } from "@/actions/translate";
import { useStatusAlert } from "@/components/StatusAlert";
import { useLocale } from "@/components/LocaleProvider";
import {
  PUBLIC_LOCALES,
  PUBLIC_LOCALE_META,
  type PublicLocale,
} from "@/i18n/config";
import { InfoViewProvider, InfoViewBox, useInfoView } from "./InfoView";

type AboutZoneKey = "heading" | "bio" | "cta";

export default function AdminAboutPageEditor({
  initialContent,
}: {
  initialContent: AboutPageContent;
}) {
  const { adminLocale } = useLocale();
  const isUk = adminLocale === "uk";

  return (
    <InfoViewProvider
      defaultHint={{
        title: isUk ? "Редактор «Про мене»" : "About Me Editor",
        text: isUk
          ? "Перемикайте вкладки EN / UA / PL / RU або натисніть «Перекласти», щоб заповнити всі 4 мови."
          : "Switch between EN / UA / PL / RU tabs or click Auto-Translate to fill all 4 languages.",
        tone: "default",
      }}
    >
      <AdminAboutPageEditorInner initialContent={initialContent} />
    </InfoViewProvider>
  );
}

function AdminAboutPageEditorInner({
  initialContent,
}: {
  initialContent: AboutPageContent;
}) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const { bindInfo } = useInfoView();
  const { tAdmin, adminLocale } = useLocale();
  const isUk = adminLocale === "uk";

  const portraitInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const ABOUT_ZONES = {
    heading: {
      name: isUk ? "Заголовок" : "Heading",
      style: CMS_ZONE_STYLES.amber,
    },
    bio: {
      name: isUk ? "Біографія" : "Artist Story",
      style: CMS_ZONE_STYLES.sky,
    },
    cta: {
      name: isUk ? "Кнопка" : "Button",
      style: CMS_ZONE_STYLES.emerald,
    },
  } as const;

  const [editLocale, setEditLocale] = useState<PublicLocale>("en");
  const [translations, setTranslations] = useState<
    Record<PublicLocale, AboutPageLocalizedFields>
  >(initialContent.translations);

  const [ctaHref, setCtaHref] = useState(initialContent.cta_href);
  const [portraitUrl, setPortraitUrl] = useState<string | null>(
    initialContent.portrait_url,
  );
  const [portraitPath, setPortraitPath] = useState<string | null>(
    initialContent.portrait_path,
  );
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(
    initialContent.bg_image_url,
  );
  const [bgImagePath, setBgImagePath] = useState<string | null>(
    initialContent.bg_image_path,
  );
  const [overlayOpacity, setOverlayOpacity] = useState(
    initialContent.overlay_opacity,
  );
  const [showSeo, setShowSeo] = useState(false);

  const [showGuides, setShowGuides] = useState(true);
  const [activeZone, setActiveZone] = useState<AboutZoneKey | null>(null);

  const [preparedPortrait, setPreparedPortrait] =
    useState<PreparedImage | null>(null);
  const [localPortraitUrl, setLocalPortraitUrl] = useState<string | null>(null);
  const [isPreparingPortrait, setIsPreparingPortrait] = useState(false);

  const [preparedBg, setPreparedBg] = useState<PreparedImage | null>(null);
  const [localBgUrl, setLocalBgUrl] = useState<string | null>(null);
  const [isPreparingBg, setIsPreparingBg] = useState(false);

  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setPortraitUrl(initialContent.portrait_url);
    setPortraitPath(initialContent.portrait_path);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setOverlayOpacity(initialContent.overlay_opacity);
  }, [initialContent]);

  useEffect(() => {
    return () => {
      if (localPortraitUrl) URL.revokeObjectURL(localPortraitUrl);
    };
  }, [localPortraitUrl]);

  useEffect(() => {
    return () => {
      if (localBgUrl) URL.revokeObjectURL(localBgUrl);
    };
  }, [localBgUrl]);

  const currentFields = translations[editLocale];
  const enFields = translations.en;

  const updateField = (key: keyof AboutPageLocalizedFields, value: string) => {
    setTranslations((prev) => ({
      ...prev,
      [editLocale]: {
        ...prev[editLocale],
        [key]: value,
      },
    }));
  };

  const activePortraitUrl = localPortraitUrl || portraitUrl;
  const activeBgUrl = localBgUrl || bgImageUrl;
  const ctaRouteLabel =
    ALLOWED_CTA_ROUTES.find((r) => r.href === ctaHref)?.label || ctaHref;

  const isPreparing = isPreparingPortrait || isPreparingBg;

  const hasChanges =
    Boolean(preparedPortrait) ||
    Boolean(preparedBg) ||
    JSON.stringify(translations) !==
      JSON.stringify(initialContent.translations) ||
    ctaHref !== initialContent.cta_href ||
    portraitUrl !== initialContent.portrait_url ||
    portraitPath !== initialContent.portrait_path ||
    bgImageUrl !== initialContent.bg_image_url ||
    bgImagePath !== initialContent.bg_image_path ||
    overlayOpacity !== initialContent.overlay_opacity;

  const handleAutoTranslateAll = async () => {
    if (isTranslating) return;
    if (!currentFields.heading.trim() && !currentFields.bio.trim()) {
      showAlert({
        status: "error",
        title: isUk ? "Немає тексту" : "Nothing to Translate",
        message: isUk
          ? "Спочатку введіть заголовок або текст біографії у поточній вкладці."
          : "Type a heading or biography in the current tab first.",
      });
      return;
    }

    setIsTranslating(true);
    const res = await translateFieldsAction(editLocale, currentFields);
    setIsTranslating(false);

    if (res.error || !res.translations) {
      showAlert({
        status: "error",
        title: isUk ? "Помилка перекладу" : "Auto-Translate Failed",
        message: res.error || "Could not translate fields.",
      });
      return;
    }

    setTranslations(res.translations);
    showAlert({
      status: "success",
      title: isUk ? "Перекладено на всі 4 мови" : "Translated to All 4 Languages",
      message: isUk
        ? "Вкладки EN, UA, PL та RU заповнено. Перевірте їх і натисніть «Зберегти зміни»."
        : "EN, UA, PL, and RU tabs have been filled. Review them and click Save Changes to publish.",
    });
  };

  const handlePortraitPicked = async (file?: File | null) => {
    if (!file) return;
    setIsPreparingPortrait(true);
    try {
      const prepared = await prepareImageForUpload(file, {
        maxDimension: 1800,
        quality: 0.9,
        recommendedMinWidth: 800,
        minWidth: 400,
        minHeight: 400,
        requireLandscape: false,
      });
      if (localPortraitUrl) URL.revokeObjectURL(localPortraitUrl);
      const nextPreview = URL.createObjectURL(prepared.file);
      setPreparedPortrait(prepared);
      setLocalPortraitUrl(nextPreview);
    } catch (err: any) {
      showAlert({
        status: "error",
        title: tAdmin.mainEditor.imageRejectedTitle,
        message: err?.message || "Could not process this image.",
      });
    } finally {
      setIsPreparingPortrait(false);
      if (portraitInputRef.current) portraitInputRef.current.value = "";
    }
  };

  const handleBgPicked = async (file?: File | null) => {
    if (!file) return;
    setIsPreparingBg(true);
    try {
      const prepared = await prepareImageForUpload(file, {
        maxDimension: 2560,
        quality: 0.88,
        recommendedMinWidth: 1600,
        minWidth: 1200,
        minHeight: 675,
        requireLandscape: true,
      });
      if (localBgUrl) URL.revokeObjectURL(localBgUrl);
      const nextPreview = URL.createObjectURL(prepared.file);
      setPreparedBg(prepared);
      setLocalBgUrl(nextPreview);
    } catch (err: any) {
      showAlert({
        status: "error",
        title: tAdmin.mainEditor.imageRejectedTitle,
        message: err?.message || "Could not process this background image.",
      });
    } finally {
      setIsPreparingBg(false);
      if (bgInputRef.current) bgInputRef.current.value = "";
    }
  };

  const handleRemovePortrait = () => {
    if (localPortraitUrl) URL.revokeObjectURL(localPortraitUrl);
    setLocalPortraitUrl(null);
    setPreparedPortrait(null);
    setPortraitUrl(null);
    setPortraitPath(null);
  };

  const handleRemoveBg = () => {
    if (localBgUrl) URL.revokeObjectURL(localBgUrl);
    setLocalBgUrl(null);
    setPreparedBg(null);
    setBgImageUrl(null);
    setBgImagePath(null);
  };

  const handleDiscardChanges = () => {
    if (localPortraitUrl) URL.revokeObjectURL(localPortraitUrl);
    if (localBgUrl) URL.revokeObjectURL(localBgUrl);
    setLocalPortraitUrl(null);
    setPreparedPortrait(null);
    setLocalBgUrl(null);
    setPreparedBg(null);
    setTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setPortraitUrl(initialContent.portrait_url);
    setPortraitPath(initialContent.portrait_path);
    setBgImageUrl(initialContent.bg_image_url);
    setBgImagePath(initialContent.bg_image_path);
    setOverlayOpacity(initialContent.overlay_opacity);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    const uploadedPaths: string[] = [];
    const supabase = createBrowserSupabase();

    try {
      let nextPortraitUrl = portraitUrl;
      let nextPortraitPath = portraitPath;
      let nextBgUrl = bgImageUrl;
      let nextBgPath = bgImagePath;

      if (preparedPortrait) {
        const safeName = preparedPortrait.file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "-",
        );
        const filePath = `about/portrait-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("site-media")
          .upload(filePath, preparedPortrait.file, {
            contentType: preparedPortrait.file.type,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            uploadError.message || "Failed to upload portrait image.",
          );
        }

        uploadedPaths.push(filePath);
        const { data: publicUrlData } = supabase.storage
          .from("site-media")
          .getPublicUrl(filePath);

        nextPortraitUrl = publicUrlData.publicUrl;
        nextPortraitPath = filePath;
      }

      if (preparedBg) {
        const safeName = preparedBg.file.name.replace(
          /[^a-zA-Z0-9._-]/g,
          "-",
        );
        const filePath = `about/bg-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("site-media")
          .upload(filePath, preparedBg.file, {
            contentType: preparedBg.file.type,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            uploadError.message || "Failed to upload background image.",
          );
        }

        uploadedPaths.push(filePath);
        const { data: publicUrlData } = supabase.storage
          .from("site-media")
          .getPublicUrl(filePath);

        nextBgUrl = publicUrlData.publicUrl;
        nextBgPath = filePath;
      }

      const result = await saveAboutPageContentAction({
        ...translations.en,
        cta_href: ctaHref,
        portrait_url: nextPortraitUrl,
        portrait_path: nextPortraitPath,
        bg_image_url: nextBgUrl,
        bg_image_path: nextBgPath,
        overlay_opacity: overlayOpacity,
        translations,
      });

      if (result?.error) {
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("site-media").remove(uploadedPaths);
        }
        showAlert({
          status: "error",
          title: tAdmin.mainEditor.saveFailedTitle,
          message: result.error,
        });
        return;
      }

      if (localPortraitUrl) URL.revokeObjectURL(localPortraitUrl);
      if (localBgUrl) URL.revokeObjectURL(localBgUrl);
      setLocalPortraitUrl(null);
      setPreparedPortrait(null);
      setLocalBgUrl(null);
      setPreparedBg(null);
      setPortraitUrl(nextPortraitUrl);
      setPortraitPath(nextPortraitPath);
      setBgImageUrl(nextBgUrl);
      setBgImagePath(nextBgPath);

      showAlert({
        status: "success",
        title: isUk ? "Сторінку «Про мене» оновлено" : "About Me Published",
        message: isUk
          ? "Ваша біографія та фото вже оновлені на сайті."
          : "Your biography and photos are now live on /about.",
        onClose: () => router.refresh(),
      });
    } catch (err: any) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from("site-media").remove(uploadedPaths);
      }
      showAlert({
        status: "error",
        title: tAdmin.mainEditor.uploadErrorTitle,
        message: err?.message || "Something went wrong while saving.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const previewBio =
    currentFields.bio || enFields.bio || DEFAULT_ABOUT_PAGE_CONTENT.bio;

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col flex-1 min-h-0 gap-5"
    >
      {/* TOP HEADER BAR WITH ACTION BUTTONS */}
      <div className="shrink-0 flex flex-wrap items-center justify-between pb-4 border-b border-border gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-primary">
            <UserRound size={16} className="shrink-0" />
          </span>
          <div>
            <h2 className="font-bold text-xl text-foreground leading-tight">
              {tAdmin.websitePages.about}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {tAdmin.websitePages.publicRoute}{" "}
              <code className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-[11px]">
                /about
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
        {/* LIVE MINI-PREVIEW (2-COLUMN LAYOUT) */}
        <div className="shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {tAdmin.mainEditor.livePreview} (
                {PUBLIC_LOCALE_META[editLocale].short})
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
              href="/about"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              {tAdmin.common.openLivePage} <ExternalLink size={12} />
            </a>
          </div>

          <div className="relative w-full rounded-2xl overflow-hidden border border-border bg-background p-5 sm:p-7 shadow-sm">
            {activeBgUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeBgUrl}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 transition-colors duration-200"
                  style={{
                    backgroundColor: `rgba(0, 0, 0, ${overlayOpacity / 100})`,
                  }}
                />
              </>
            )}

            <div className="relative z-10 flex flex-col gap-5">
              {/* TOP ROW: HEADING LEFT + BUTTON RIGHT */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${
                  activeBgUrl ? "border-white/20" : "border-border"
                }`}
              >
                <div className="relative pt-3">
                  {showGuides && (
                    <span
                      className={`absolute -top-1.5 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.heading.style.tab}`}
                    >
                      {ABOUT_ZONES.heading.name}
                    </span>
                  )}
                  <div
                    className={`rounded-xl px-2.5 py-1 transition-all duration-200 ${
                      showGuides
                        ? `border-2 ${ABOUT_ZONES.heading.style.previewBorder} ${
                            activeZone === "heading"
                              ? ABOUT_ZONES.heading.style.previewActive
                              : ""
                          }`
                        : ""
                    }`}
                  >
                    <h3
                      className={`text-xl sm:text-2xl font-bold tracking-tight ${
                        activeBgUrl ? "text-white" : "text-foreground"
                      }`}
                    >
                      {currentFields.heading ||
                        enFields.heading ||
                        DEFAULT_ABOUT_PAGE_CONTENT.heading}
                    </h3>
                  </div>
                </div>

                <div className="relative pt-3">
                  {showGuides && (
                    <span
                      className={`absolute -top-1.5 right-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.cta.style.tab}`}
                    >
                      {ABOUT_ZONES.cta.name}
                    </span>
                  )}
                  <div
                    className={`rounded-xl p-1 transition-all duration-200 ${
                      showGuides
                        ? `border-2 ${ABOUT_ZONES.cta.style.previewBorder} ${
                            activeZone === "cta"
                              ? ABOUT_ZONES.cta.style.previewActive
                              : ""
                          }`
                        : ""
                    }`}
                  >
                    <span
                      className={`inline-block px-5 py-2 rounded-lg text-xs font-bold shadow-sm ${
                        activeBgUrl
                          ? "bg-primary text-primary-foreground"
                          : "bg-foreground text-background dark:bg-card dark:text-card-foreground border border-border"
                      }`}
                    >
                      {currentFields.cta_label ||
                        enFields.cta_label ||
                        DEFAULT_ABOUT_PAGE_CONTENT.cta_label}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2 COLUMNS: BIO LEFT + PORTRAIT RIGHT */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-7 relative pt-3">
                  {showGuides && (
                    <span
                      className={`absolute -top-1.5 left-2 z-20 px-2 py-0.5 rounded-t-md text-[9px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.bio.style.tab}`}
                    >
                      {ABOUT_ZONES.bio.name}
                    </span>
                  )}
                  <div
                    className={`rounded-xl px-3 py-2 transition-all duration-200 ${
                      showGuides
                        ? `border-2 ${ABOUT_ZONES.bio.style.previewBorder} ${
                            activeZone === "bio"
                              ? ABOUT_ZONES.bio.style.previewActive
                              : ""
                          }`
                        : ""
                    }`}
                  >
                    <p
                      className={`text-xs sm:text-sm leading-relaxed line-clamp-6 whitespace-pre-line ${
                        activeBgUrl ? "text-white/90" : "text-foreground/80"
                      }`}
                    >
                      {previewBio}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5">
                  {activePortraitUrl ? (
                    <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden border border-border shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activePortraitUrl}
                        alt="Artist portrait preview"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-44 sm:h-52 rounded-xl border-2 border-dashed border-border/80 bg-muted/30 flex flex-col items-center justify-center gap-1.5 text-muted-foreground">
                      <UserRound size={24} className="opacity-50" />
                      <span className="text-[11px] font-semibold">
                        {isUk ? "Фото художниці" : "Artist Photo"}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2-COLUMN EDITOR GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
          {/* LEFT: TEXT & BUTTON FIELDS */}
          <div className="space-y-5 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20">
            {/* CONTENT LANGUAGE TABS + DEEPL AUTO-TRANSLATE */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-border pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {tAdmin.mainEditor.contentLanguage}
              </span>
              <div className="flex items-center gap-1 rounded-xl bg-background border border-border p-1">
                {PUBLIC_LOCALES.map((loc) => {
                  const isFilled = Boolean(translations[loc].heading.trim());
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
                          title={tAdmin.mainEditor.notTranslatedTooltip}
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
                  ? isUk
                    ? "Перекладаю..."
                    : "Translating..."
                  : isUk
                    ? `Перекласти з ${PUBLIC_LOCALE_META[editLocale].short}`
                    : `Auto-Translate from ${PUBLIC_LOCALE_META[editLocale].short}`}
              </button>
            </div>

            {/* HEADING INPUT (AMBER) */}
            <div
              className="flex flex-col"
              onMouseEnter={() => setActiveZone("heading")}
              onMouseLeave={() => setActiveZone(null)}
              onFocus={() => setActiveZone("heading")}
              onBlur={() => setActiveZone(null)}
            >
              <div className="flex items-end pl-3">
                <span
                  className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.heading.style.tab}`}
                >
                  {ABOUT_ZONES.heading.name} (
                  {PUBLIC_LOCALE_META[editLocale].short})
                </span>
              </div>
              <div
                className={`rounded-xl rounded-tl-none border-2 bg-background p-2 transition-all ${ABOUT_ZONES.heading.style.inputBox}`}
                {...bindInfo({
                  title: ABOUT_ZONES.heading.name,
                  text: isUk
                    ? "Заголовок сторінки «Про мене»."
                    : "Main heading displayed at the top left of the About Me page.",
                  tone: "info",
                })}
              >
                <Input
                  value={currentFields.heading}
                  onChange={(e) => updateField("heading", e.target.value)}
                  maxLength={100}
                  required={editLocale === "en"}
                  placeholder={
                    editLocale === "en"
                      ? "e.g. Shortly about me"
                      : enFields.heading
                  }
                  className="border-0 shadow-none focus-visible:ring-0 h-9 bg-transparent px-2"
                />
              </div>
            </div>

            {/* BIO TEXTAREA (SKY) */}
            <div
              className="flex flex-col"
              onMouseEnter={() => setActiveZone("bio")}
              onMouseLeave={() => setActiveZone(null)}
              onFocus={() => setActiveZone("bio")}
              onBlur={() => setActiveZone(null)}
            >
              <div className="flex items-end pl-3">
                <span
                  className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.bio.style.tab}`}
                >
                  {ABOUT_ZONES.bio.name} ({PUBLIC_LOCALE_META[editLocale].short}
                  )
                </span>
              </div>
              <div
                className={`rounded-xl rounded-tl-none border-2 bg-background p-2 transition-all ${ABOUT_ZONES.bio.style.inputBox}`}
                {...bindInfo({
                  title: ABOUT_ZONES.bio.name,
                  text: isUk
                    ? "Розкажіть про себе. Порожній рядок створює новий абзац."
                    : "Your artist story. Leave a blank line between paragraphs.",
                  tone: "info",
                })}
              >
                <Textarea
                  value={currentFields.bio}
                  onChange={(e) => updateField("bio", e.target.value)}
                  maxLength={4000}
                  required={editLocale === "en"}
                  placeholder={enFields.bio}
                  className="border-0 shadow-none focus-visible:ring-0 bg-transparent px-2 min-h-[180px] leading-relaxed"
                />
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
                  className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${ABOUT_ZONES.cta.style.tab}`}
                >
                  {ABOUT_ZONES.cta.name} ({PUBLIC_LOCALE_META[editLocale].short}
                  )
                </span>
              </div>
              <div
                className={`rounded-xl rounded-tl-none border-2 bg-background p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 transition-all ${ABOUT_ZONES.cta.style.inputBox}`}
              >
                <div
                  className="space-y-1"
                  {...bindInfo({
                    title: tAdmin.mainEditor.buttonLabel,
                    text: tAdmin.mainEditor.buttonLabelHint,
                    tone: "info",
                  })}
                >
                  <label className="text-[11px] font-semibold text-muted-foreground block">
                    {tAdmin.mainEditor.buttonLabel}
                  </label>
                  <Input
                    value={currentFields.cta_label}
                    onChange={(e) => updateField("cta_label", e.target.value)}
                    maxLength={40}
                    required={editLocale === "en"}
                    placeholder={
                      editLocale === "en"
                        ? "e.g. MY SERVICES"
                        : enFields.cta_label
                    }
                    className="bg-muted/30 border-border h-9 rounded-lg"
                  />
                </div>

                <div
                  className="space-y-1"
                  {...bindInfo({
                    title: tAdmin.mainEditor.opensPage,
                    text: tAdmin.mainEditor.opensPageHint,
                    tone: "info",
                  })}
                >
                  <label className="text-[11px] font-semibold text-muted-foreground block">
                    {tAdmin.mainEditor.opensPage}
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
                  <Search size={13} /> {tAdmin.mainEditor.seoToggle} —{" "}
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
                      title: tAdmin.mainEditor.seoToggle,
                      text: tAdmin.mainEditor.seoTitleHint,
                      tone: "info",
                    })}
                  >
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {tAdmin.mainEditor.seoTitle}
                    </label>
                    <Input
                      value={currentFields.seo_title}
                      onChange={(e) => updateField("seo_title", e.target.value)}
                      maxLength={70}
                      placeholder={`${currentFields.heading || enFields.heading} — Luromart Studio`}
                      className="bg-background border-input h-9 rounded-xl text-sm"
                    />
                  </div>
                  <div
                    className="space-y-1.5"
                    {...bindInfo({
                      title: tAdmin.mainEditor.seoToggle,
                      text: tAdmin.mainEditor.seoDescHint,
                      tone: "info",
                    })}
                  >
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {tAdmin.mainEditor.seoDesc}
                    </label>
                    <Textarea
                      value={currentFields.seo_description}
                      onChange={(e) =>
                        updateField("seo_description", e.target.value)
                      }
                      maxLength={170}
                      placeholder="Meet Ukrainian painter and art teacher Liudmyla Romashchenko in Halifax, Nova Scotia."
                      className="bg-background border-input rounded-xl text-sm min-h-[76px]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: ARTIST PHOTO + OPTIONAL BACKGROUND IMAGE */}
          <div className="space-y-5 p-4 sm:p-5 rounded-2xl border border-border bg-muted/20 flex flex-col">
            {/* 1. ARTIST PORTRAIT PHOTO */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <UserRound size={15} className="text-primary" />
                  {isUk ? "Фото художниці (права колонка)" : "Artist Photo (Right Column)"}
                </h3>
                {activePortraitUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePortrait}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} /> {isUk ? "Прибрати" : "Remove"}
                  </button>
                )}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handlePortraitPicked(e.dataTransfer.files?.[0]);
                }}
                {...bindInfo({
                  title: isUk ? "Фото художниці" : "Artist Photo",
                  text: isUk
                    ? "Відображається у правій колонці поруч із текстом біографії."
                    : "Displayed in the right column alongside your biography text.",
                  tone: "info",
                })}
              >
                <input
                  ref={portraitInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => handlePortraitPicked(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => portraitInputRef.current?.click()}
                  disabled={isPreparingPortrait || isSaving}
                  className="w-full p-4 rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-background/60 hover:bg-muted/40 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer disabled:opacity-60"
                >
                  {isPreparingPortrait ? (
                    <Loader2 size={20} className="animate-spin text-primary" />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Upload size={18} />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {isPreparingPortrait
                        ? tAdmin.mainEditor.uploadChecking
                        : isUk
                          ? "Завантажити фото художниці"
                          : "Click or drop artist photo"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isUk
                        ? "Мін. 400 × 400px • Вертикальне або квадратне • WebP"
                        : "Min 400 × 400px • Portrait or square • Auto WebP"}
                    </p>
                  </div>
                </button>
              </div>

              {preparedPortrait && (
                <div className="p-2.5 rounded-xl border text-xs flex items-center gap-2 bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span className="font-semibold">
                    {preparedPortrait.width} × {preparedPortrait.height}px (
                    {preparedPortrait.sizeKb} KB WebP)
                  </span>
                </div>
              )}
            </div>

            {/* 2. OPTIONAL PAGE BACKGROUND IMAGE */}
            <div className="space-y-3 pt-2 border-t border-border/70">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <ImageIcon size={15} className="text-primary" />
                  {isUk
                    ? "Фон сторінки (необов'язково)"
                    : "Page Background (Optional)"}
                </h3>
                {activeBgUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveBg}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 size={12} /> {isUk ? "Прибрати фон" : "Remove Bg"}
                  </button>
                )}
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleBgPicked(e.dataTransfer.files?.[0]);
                }}
                {...bindInfo({
                  title: isUk ? "Фон сторінки" : "Page Background",
                  text: isUk
                    ? "Необов'язкове широке фонове зображення позаду всієї сторінки «Про мене»."
                    : "Optional wide background photo behind the About Me section. Leave empty for a clean solid theme background.",
                  tone: "info",
                })}
              >
                <input
                  ref={bgInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => handleBgPicked(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => bgInputRef.current?.click()}
                  disabled={isPreparingBg || isSaving}
                  className="w-full p-4 rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-background/60 hover:bg-muted/40 transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer disabled:opacity-60"
                >
                  {isPreparingBg ? (
                    <Loader2 size={20} className="animate-spin text-primary" />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Upload size={18} />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {isPreparingBg
                        ? tAdmin.mainEditor.uploadChecking
                        : isUk
                          ? "Завантажити фонове зображення"
                          : "Click or drop background photo"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isUk
                        ? "Горизонтальне • Мін. 1200 × 675px • WebP"
                        : "Landscape • Min 1200 × 675px • Auto WebP"}
                    </p>
                  </div>
                </button>
              </div>

              {preparedBg && (
                <div className="p-2.5 rounded-xl border text-xs flex items-center gap-2 bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span className="font-semibold">
                    {preparedBg.width} × {preparedBg.height}px (
                    {preparedBg.sizeKb} KB WebP)
                  </span>
                </div>
              )}

              {activeBgUrl && (
                <div
                  className="space-y-1.5 pt-1"
                  {...bindInfo({
                    title: tAdmin.mainEditor.overlayTint,
                    text: tAdmin.mainEditor.overlayTintHint,
                    tone: "info",
                  })}
                >
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold uppercase tracking-wider text-muted-foreground">
                      {tAdmin.mainEditor.overlayTint}
                    </label>
                    <span className="font-bold text-foreground">
                      {overlayOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    step={5}
                    value={overlayOpacity}
                    onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                </div>
              )}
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
