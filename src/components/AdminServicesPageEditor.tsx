"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Save,
  RotateCcw,
  Loader2,
  ExternalLink,
  ChevronDown,
  Search,
  Languages,
  Paintbrush,
  Plus,
  Trash2,
  Images,
  X,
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
  ALLOWED_SERVICE_ICONS,
  MAX_SERVICE_SLIDES,
  SERVICES_BG_FAMILIES,
  SERVICES_BG_SHADE_MAP,
  type ServiceIconKey,
  type ServiceItem,
  type ServiceSlideImage,
  type ServicesBgFamilyId,
  type ServicesBgTheme,
  type ServicesPageContent,
  type ServicesPageLocalizedFields,
} from "@/lib/site-content";
import { prepareImageForUpload } from "@/lib/image-prep";
import { CMS_ZONE_STYLES } from "@/lib/cms-zones";
import { saveServicesPageContentAction } from "@/actions/cms";
import { translateFieldsAction } from "@/actions/translate";
import { useStatusAlert } from "@/components/StatusAlert";
import { useLocale } from "@/components/LocaleProvider";
import {
  PUBLIC_LOCALES,
  PUBLIC_LOCALE_META,
  type PublicLocale,
} from "@/i18n/config";
import {
  ServiceFlipCard,
  ServiceIcon,
  type ServiceCardZoneKey,
} from "@/components/ServicesGridClient";

const ICON_LABELS: Record<ServiceIconKey, string> = {
  paintbrush: "Paintbrush",
  pentool: "Illustration Pen",
  palette: "Color Palette",
  frame: "Picture Frame",
  book: "Book Illustration",
  pencil: "Sketch Pencil",
  brush: "Fine Brush",
  canvas: "Canvas Artwork",
};

interface PendingSlideUpload {
  id: string;
  serviceId: string;
  file: File;
  localUrl: string;
}

interface PendingIconUpload {
  serviceId: string;
  file: File;
  localUrl: string;
}

async function validateSvgFile(file: File): Promise<void> {
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".svg")) {
    throw new Error("Only .svg files are allowed for custom icons.");
  }
  if (file.type && file.type !== "image/svg+xml") {
    throw new Error("Invalid file type. Please upload a real SVG file.");
  }
  if (file.size > 100 * 1024) {
    throw new Error("SVG icon must be 100 KB or smaller.");
  }

  const text = await file.text();
  const trimmed = text.trim();
  if (!trimmed.includes("<svg") || !trimmed.includes("</svg>")) {
    throw new Error("This file does not contain valid SVG markup.");
  }
  if (
    /<script[\s>]/i.test(trimmed) ||
    /javascript:/i.test(trimmed) ||
    /\son[a-z]+\s*=/i.test(trimmed) ||
    /<foreignObject[\s>]/i.test(trimmed)
  ) {
    throw new Error("SVG contains unsafe scripts or event handlers.");
  }
}

export default function AdminServicesPageEditor({
  initialContent,
}: {
  initialContent: ServicesPageContent;
}) {
  const router = useRouter();
  const { showAlert } = useStatusAlert();
  const { tAdmin, adminLocale } = useLocale();
  const isUk = adminLocale === "uk";

  const [editLocale, setEditLocale] = useState<PublicLocale>("en");
  const [pageTranslations, setPageTranslations] = useState<
    Record<PublicLocale, ServicesPageLocalizedFields>
  >(initialContent.translations);
  const [ctaHref, setCtaHref] = useState(initialContent.cta_href);
  const [bgTheme, setBgTheme] = useState<ServicesBgTheme>(
    initialContent.bg_theme,
  );
  const [openBgFamily, setOpenBgFamily] = useState<ServicesBgFamilyId | null>(
    null,
  );
  const [services, setServices] = useState<ServiceItem[]>(
    initialContent.services,
  );
  const [previewServiceId, setPreviewServiceId] = useState<string>(
    initialContent.services[0]?.id || "",
  );
  const [activeZone, setActiveZone] = useState<ServiceCardZoneKey | null>(null);

  const [pendingUploads, setPendingUploads] = useState<PendingSlideUpload[]>(
    [],
  );
  const [pendingIcons, setPendingIcons] = useState<PendingIconUpload[]>([]);
  const [showPageSettings, setShowPageSettings] = useState(false);
  const [preparingServiceId, setPreparingServiceId] = useState<string | null>(
    null,
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setPageTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setBgTheme(initialContent.bg_theme);
    setServices(initialContent.services);
    if (
      !initialContent.services.some((s) => s.id === previewServiceId) &&
      initialContent.services[0]
    ) {
      setPreviewServiceId(initialContent.services[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContent]);

  useEffect(() => {
    return () => {
      pendingUploads.forEach((p) => URL.revokeObjectURL(p.localUrl));
      pendingIcons.forEach((p) => URL.revokeObjectURL(p.localUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const previewService =
    services.find((s) => s.id === previewServiceId) || services[0];

  const currentPageFields = pageTranslations[editLocale];
  const ctaRouteLabel =
    ALLOWED_CTA_ROUTES.find((r) => r.href === ctaHref)?.label || ctaHref;

  const isPreparing = Boolean(preparingServiceId);

  const hasChanges =
    pendingUploads.length > 0 ||
    pendingIcons.length > 0 ||
    ctaHref !== initialContent.cta_href ||
    bgTheme !== initialContent.bg_theme ||
    JSON.stringify(pageTranslations) !==
      JSON.stringify(initialContent.translations) ||
    JSON.stringify(services) !== JSON.stringify(initialContent.services);

  const updateServiceField = (
    serviceId: string,
    key: "title" | "description",
    value: string,
  ) => {
    setPreviewServiceId(serviceId);
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId
          ? {
              ...svc,
              translations: {
                ...svc.translations,
                [editLocale]: {
                  ...svc.translations[editLocale],
                  [key]: value,
                },
              },
            }
          : svc,
      ),
    );
  };

  const updateServiceIcon = (serviceId: string, icon: ServiceIconKey) => {
    setPreviewServiceId(serviceId);
    // Clear any custom SVG when choosing a built-in icon
    setPendingIcons((prev) => {
      prev
        .filter((p) => p.serviceId === serviceId)
        .forEach((p) => URL.revokeObjectURL(p.localUrl));
      return prev.filter((p) => p.serviceId !== serviceId);
    });
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId
          ? { ...svc, icon, custom_icon_url: null, custom_icon_path: null }
          : svc,
      ),
    );
  };

  const handleSvgIconPicked = async (
    serviceId: string,
    file?: File | null,
  ) => {
    if (!file) return;
    setPreviewServiceId(serviceId);
    try {
      await validateSvgFile(file);
      const localUrl = URL.createObjectURL(file);
      setPendingIcons((prev) => {
        prev
          .filter((p) => p.serviceId === serviceId)
          .forEach((p) => URL.revokeObjectURL(p.localUrl));
        return [
          ...prev.filter((p) => p.serviceId !== serviceId),
          { serviceId, file, localUrl },
        ];
      });
    } catch (err: any) {
      showAlert({
        status: "error",
        title: isUk ? "Невірний SVG файл" : "Invalid SVG Icon",
        message: err?.message || "Please upload a valid .svg icon file.",
      });
    }
  };

  const handleRemoveCustomIcon = (serviceId: string) => {
    setPendingIcons((prev) => {
      prev
        .filter((p) => p.serviceId === serviceId)
        .forEach((p) => URL.revokeObjectURL(p.localUrl));
      return prev.filter((p) => p.serviceId !== serviceId);
    });
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId
          ? { ...svc, custom_icon_url: null, custom_icon_path: null }
          : svc,
      ),
    );
  };

  const updatePageField = (
    key: keyof ServicesPageLocalizedFields,
    value: string,
  ) => {
    setPageTranslations((prev) => ({
      ...prev,
      [editLocale]: {
        ...prev[editLocale],
        [key]: value,
      },
    }));
  };

  const handleAddService = () => {
    const newId = `service-${Date.now()}`;
    const newItem: ServiceItem = {
      id: newId,
      icon: "palette",
      custom_icon_url: null,
      custom_icon_path: null,
      slides: [],
      translations: {
        en: { title: "New Service", description: "" },
        uk: { title: "Нова послуга", description: "" },
        pl: { title: "Nowa usługa", description: "" },
        ru: { title: "Новая услуга", description: "" },
      },
    };
    setServices((prev) => [...prev, newItem]);
    setPreviewServiceId(newId);
  };

  const handleDeleteService = (id: string) => {
    if (services.length <= 1) return;
    const next = services.filter((s) => s.id !== id);
    setServices(next);
    setPendingUploads((prev) => {
      prev
        .filter((p) => p.serviceId === id)
        .forEach((p) => URL.revokeObjectURL(p.localUrl));
      return prev.filter((p) => p.serviceId !== id);
    });
    setPendingIcons((prev) => {
      prev
        .filter((p) => p.serviceId === id)
        .forEach((p) => URL.revokeObjectURL(p.localUrl));
      return prev.filter((p) => p.serviceId !== id);
    });
    if (previewServiceId === id && next[0]) {
      setPreviewServiceId(next[0].id);
    }
  };

  const handleAutoTranslateActive = async () => {
    if (isTranslating || !previewService) return;
    const fields = previewService.translations[editLocale];
    if (!fields.title.trim() && !fields.description.trim()) {
      showAlert({
        status: "error",
        title: isUk ? "Немає тексту" : "Nothing to Translate",
        message: isUk
          ? "Спочатку введіть заголовок або опис активної послуги."
          : "Type a header or description in the active service card first.",
      });
      return;
    }

    setIsTranslating(true);
    const res = await translateFieldsAction(editLocale, fields);
    setIsTranslating(false);

    if (res.error || !res.translations) {
      showAlert({
        status: "error",
        title: isUk ? "Помилка перекладу" : "Auto-Translate Failed",
        message: res.error || "Could not translate fields.",
      });
      return;
    }

    setServices((prev) =>
      prev.map((item) =>
        item.id === previewService.id
          ? { ...item, translations: res.translations! }
          : item,
      ),
    );
    showAlert({
      status: "success",
      title: isUk ? "Перекладено на всі 4 мови" : "Translated to All 4 Languages",
      message: isUk
        ? "Вкладки EN, UA, PL та RU для активної послуги заповнено."
        : "EN, UA, PL, and RU tabs for the active service have been filled.",
    });
  };

  const handleFilesPicked = async (
    svc: ServiceItem,
    fileList?: FileList | null,
  ) => {
    if (!fileList || fileList.length === 0) return;
    setPreviewServiceId(svc.id);

    const currentCount =
      svc.slides.length +
      pendingUploads.filter((p) => p.serviceId === svc.id).length;
    const remainingSlots = MAX_SERVICE_SLIDES - currentCount;

    if (remainingSlots <= 0) {
      showAlert({
        status: "error",
        title: isUk ? "Максимум 3 фото" : "Maximum 3 Photos",
        message: isUk
          ? "Видаліть одне фото, щоб завантажити нове."
          : "Remove an existing photo before uploading another.",
      });
      return;
    }

    const pickedFiles = Array.from(fileList).slice(0, remainingSlots);
    setPreparingServiceId(svc.id);
    const nextPending: PendingSlideUpload[] = [];

    try {
      for (const file of pickedFiles) {
        const prepared = await prepareImageForUpload(file, {
          maxDimension: 1600,
          quality: 0.88,
          recommendedMinWidth: 800,
          minWidth: 300,
          minHeight: 300,
          requireLandscape: false,
        });
        const localUrl = URL.createObjectURL(prepared.file);
        nextPending.push({
          id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          serviceId: svc.id,
          file: prepared.file,
          localUrl,
        });
      }
      if (nextPending.length > 0) {
        setPendingUploads((prev) => [...prev, ...nextPending]);
      }
    } catch (err: any) {
      showAlert({
        status: "error",
        title: tAdmin.mainEditor.imageRejectedTitle,
        message: err?.message || "Could not process one of the images.",
      });
    } finally {
      setPreparingServiceId(null);
    }
  };

  const handleRemoveExistingSlide = (serviceId: string, slideId: string) => {
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId
          ? { ...svc, slides: svc.slides.filter((s) => s.id !== slideId) }
          : svc,
      ),
    );
  };

  const handleRemovePendingSlide = (pendingId: string) => {
    setPendingUploads((prev) => {
      const found = prev.find((p) => p.id === pendingId);
      if (found) URL.revokeObjectURL(found.localUrl);
      return prev.filter((p) => p.id !== pendingId);
    });
  };

  const handleDiscardChanges = () => {
    pendingUploads.forEach((p) => URL.revokeObjectURL(p.localUrl));
    pendingIcons.forEach((p) => URL.revokeObjectURL(p.localUrl));
    setPendingUploads([]);
    setPendingIcons([]);
    setPageTranslations(initialContent.translations);
    setCtaHref(initialContent.cta_href);
    setBgTheme(initialContent.bg_theme);
    setServices(initialContent.services);
    if (initialContent.services[0]) {
      setPreviewServiceId(initialContent.services[0].id);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    const uploadedPaths: string[] = [];
    const supabase = createBrowserSupabase();

    try {
      const slidesByService = new Map<string, ServiceSlideImage[]>();
      const iconsByService = new Map<string, { url: string; path: string }>();

      for (const item of pendingUploads) {
        const safeName = item.file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const filePath = `services/${item.serviceId}-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("site-media")
          .upload(filePath, item.file, {
            contentType: item.file.type,
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            uploadError.message || "Failed to upload service photo.",
          );
        }

        uploadedPaths.push(filePath);
        const { data: publicUrlData } = supabase.storage
          .from("site-media")
          .getPublicUrl(filePath);

        const list = slidesByService.get(item.serviceId) || [];
        list.push({
          id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: publicUrlData.publicUrl,
          path: filePath,
        });
        slidesByService.set(item.serviceId, list);
      }

      for (const iconItem of pendingIcons) {
        const safeName = iconItem.file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const filePath = `services/icons/${iconItem.serviceId}-${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("site-media")
          .upload(filePath, iconItem.file, {
            contentType: "image/svg+xml",
            cacheControl: "31536000",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            uploadError.message || "Failed to upload SVG icon.",
          );
        }

        uploadedPaths.push(filePath);
        const { data: publicUrlData } = supabase.storage
          .from("site-media")
          .getPublicUrl(filePath);

        iconsByService.set(iconItem.serviceId, {
          url: publicUrlData.publicUrl,
          path: filePath,
        });
      }

      const nextServices: ServiceItem[] = services.map((svc) => {
        const addedSlides = slidesByService.get(svc.id) || [];
        const uploadedIcon = iconsByService.get(svc.id);
        return {
          ...svc,
          ...(uploadedIcon
            ? {
                custom_icon_url: uploadedIcon.url,
                custom_icon_path: uploadedIcon.path,
              }
            : {}),
          slides:
            addedSlides.length > 0
              ? [...svc.slides, ...addedSlides].slice(0, MAX_SERVICE_SLIDES)
              : svc.slides,
        };
      });

      const result = await saveServicesPageContentAction({
        ...pageTranslations.en,
        cta_href: ctaHref,
        bg_theme: bgTheme,
        services: nextServices,
        translations: pageTranslations,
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

      pendingUploads.forEach((p) => URL.revokeObjectURL(p.localUrl));
      pendingIcons.forEach((p) => URL.revokeObjectURL(p.localUrl));
      setPendingUploads([]);
      setPendingIcons([]);
      setServices(nextServices);

      showAlert({
        status: "success",
        title: isUk ? "Сторінку «Послуги» оновлено" : "Services Published",
        message: isUk
          ? "Ваші послуги та фото робіт вже на сайті."
          : "Your service cards and work photos are now live on /services.",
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

  const getCombinedSlides = (svc: ServiceItem): ServiceSlideImage[] => [
    ...svc.slides,
    ...pendingUploads
      .filter((p) => p.serviceId === svc.id)
      .map((p) => ({ id: p.id, url: p.localUrl, path: "" })),
  ];

  const getActiveIconUrl = (svc: ServiceItem): string | null => {
    const pending = pendingIcons.find((p) => p.serviceId === svc.id);
    return pending?.localUrl || svc.custom_icon_url || null;
  };

  const activeBgOption =
    SERVICES_BG_SHADE_MAP[bgTheme] || SERVICES_BG_SHADE_MAP["berry-2"];
  const activeBgFamilyId = bgTheme.split("-")[0] as ServicesBgFamilyId;
  const openFamilyObj =
    SERVICES_BG_FAMILIES.find((f) => f.id === openBgFamily) || null;

  const zoneLabels = {
    title: isUk ? "Заголовок" : "Header",
    icon: isUk ? "Іконка" : "Icon",
    description: isUk ? "Опис" : "Description",
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col flex-1 min-h-0 gap-5">
      {/* TOP HEADER BAR — SINGLE LINE, SYMMETRICAL */}
      <div className="shrink-0 flex flex-wrap items-center justify-between pb-4 border-b border-border gap-3">
        <div className="flex items-center gap-2.5">
          <Paintbrush size={18} className="text-primary shrink-0" />
          <h2 className="font-bold text-xl text-foreground leading-none">
            {tAdmin.websitePages.services}
          </h2>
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
        {/* TOP CROPPED CARD PREVIEW WITH THEME BACKGROUND PICKER IN CORNER */}
        <div className="shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {tAdmin.mainEditor.livePreview}
            </p>
            <a
              href="/services"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              {tAdmin.common.openLivePage} <ExternalLink size={12} />
            </a>
          </div>

          <div
            className={`relative w-full rounded-2xl border border-border py-7 px-4 flex flex-col items-center justify-center shadow-sm transition-colors duration-300 ${activeBgOption.pageClass}`}
          >
            {/* FLOATING 4-COLOR FAMILY PICKER + 4-SHADE DROPDOWN (TOP-RIGHT CORNER) */}
            <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card/95 backdrop-blur-sm border border-border shadow-md">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {isUk ? "Фон" : "Bg"}
                </span>
                {SERVICES_BG_FAMILIES.map((fam) => {
                  const isFamilyActive = activeBgFamilyId === fam.id;
                  const isFamilyOpen = openBgFamily === fam.id;
                  return (
                    <button
                      key={fam.id}
                      type="button"
                      title={isUk ? fam.labelUk : fam.label}
                      onClick={() =>
                        setOpenBgFamily((prev) =>
                          prev === fam.id ? null : fam.id,
                        )
                      }
                      className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                        fam.swatchClass
                      } ${
                        isFamilyActive || isFamilyOpen
                          ? "ring-2 ring-primary ring-offset-2 ring-offset-card scale-110 border-primary"
                          : "border-border hover:scale-105"
                      }`}
                    />
                  );
                })}
              </div>

              {openFamilyObj && (
                <div className="p-2 rounded-xl bg-card/95 backdrop-blur-sm border border-border shadow-xl flex flex-col gap-1.5 min-w-[180px] animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between px-1.5 pb-1 border-b border-border/70">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      {isUk ? openFamilyObj.labelUk : openFamilyObj.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenBgFamily(null)}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Close shades"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 px-1 py-1">
                    {openFamilyObj.shades.map((shade) => {
                      const isSelected = bgTheme === shade.id;
                      return (
                        <button
                          key={shade.id}
                          type="button"
                          title={isUk ? shade.labelUk : shade.label}
                          onClick={() => {
                            setBgTheme(shade.id);
                            setOpenBgFamily(null);
                          }}
                          className={`w-8 h-8 rounded-lg border transition-transform cursor-pointer ${
                            shade.swatchClass
                          } ${
                            isSelected
                              ? "ring-2 ring-primary ring-offset-2 ring-offset-card scale-105 border-primary"
                              : "border-border hover:scale-105"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {previewService && (
              <ServiceFlipCard
                key={previewService.id}
                service={{
                  id: previewService.id,
                  icon: previewService.icon,
                  custom_icon_url: getActiveIconUrl(previewService),
                  title:
                    previewService.translations[editLocale]?.title ||
                    previewService.translations.en?.title ||
                    "Service",
                  description:
                    previewService.translations[editLocale]?.description ||
                    previewService.translations.en?.description ||
                    "",
                  slides: getCombinedSlides(previewService),
                }}
                tapHint={
                  isUk
                    ? "Натисніть, щоб переглянути фото"
                    : "Click to see examples"
                }
                backLabel={isUk ? "Назад" : "Back"}
                emptySlidesLabel={
                  isUk
                    ? "Додайте фото у рядку нижче"
                    : "Add work photos in the row below"
                }
                showGuides
                activeZone={activeZone}
                zoneLabels={zoneLabels}
              />
            )}
          </div>
        </div>

        {/* SEPARATED CONTROLS: LOCALIZATION BOX (LEFT) + INDEPENDENT ADD SERVICE BUTTON (RIGHT) */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
          {/* LOCALIZATION + AUTO-TRANSLATE BOX */}
          <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-2xl border border-border bg-muted/20">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {tAdmin.mainEditor.contentLanguage}
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-background border border-border p-1">
              {PUBLIC_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setEditLocale(loc)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    editLocale === loc
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {PUBLIC_LOCALE_META[loc].short}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={isTranslating}
              onClick={handleAutoTranslateActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/12 hover:bg-primary/20 border border-primary/25 text-primary text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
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

          {/* INDEPENDENT ADD SERVICE BUTTON (OUTSIDE LOCALIZATION BORDER) */}
          <button
            type="button"
            onClick={handleAddService}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus size={15} /> {isUk ? "Додати послугу" : "Add Service"}
          </button>
        </div>

        {/* SERVICE CARDS LIST — EACH ROW HAS 2 COLUMNS (TEXT LEFT, MAX 3 PHOTOS RIGHT) */}
        <div className="space-y-4">
          {services.map((svc, idx) => {
            const isPreviewed = svc.id === previewService?.id;
            const fields = svc.translations[editLocale];
            const enFields = svc.translations.en;
            const rowPending = pendingUploads.filter(
              (p) => p.serviceId === svc.id,
            );
            const totalPhotos = svc.slides.length + rowPending.length;
            const isRowPreparing = preparingServiceId === svc.id;
            const activeIconUrl = getActiveIconUrl(svc);

            return (
              <div
                key={svc.id}
                onMouseEnter={() => setPreviewServiceId(svc.id)}
                onFocus={() => setPreviewServiceId(svc.id)}
                className={`rounded-2xl border p-4 sm:p-5 transition-all bg-muted/20 ${
                  isPreviewed
                    ? "border-primary/50 shadow-xs"
                    : "border-border hover:border-border/80"
                }`}
              >
                {/* ROW TOP BAR */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border/70">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-primary/12 text-primary text-xs font-extrabold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-foreground">
                      {fields.title || enFields.title || `Service #${idx + 1}`}
                    </span>
                  </div>

                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc.id)}
                      title={isUk ? "Видалити послугу" : "Remove service"}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-background hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 text-muted-foreground text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <Trash2 size={12} /> {isUk ? "Видалити" : "Delete"}
                    </button>
                  )}
                </div>

                {/* 2-COLUMN ROW CONTENT */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
                  {/* LEFT COLUMN: HEADER, ART ICONS + SVG UPLOAD, DESCRIPTION */}
                  <div className="space-y-4 flex flex-col">
                    {/* HEADER INPUT (AMBER) */}
                    <div
                      className="flex flex-col"
                      onMouseEnter={() => setActiveZone("title")}
                      onMouseLeave={() => setActiveZone(null)}
                      onFocus={() => setActiveZone("title")}
                      onBlur={() => setActiveZone(null)}
                    >
                      <div className="flex items-end pl-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${CMS_ZONE_STYLES.amber.tab}`}
                        >
                          {zoneLabels.title} (
                          {PUBLIC_LOCALE_META[editLocale].short})
                        </span>
                      </div>
                      <div
                        className={`rounded-xl rounded-tl-none border-2 bg-background p-1.5 transition-all ${CMS_ZONE_STYLES.amber.inputBox}`}
                      >
                        <Input
                          value={fields.title}
                          onChange={(e) =>
                            updateServiceField(svc.id, "title", e.target.value)
                          }
                          maxLength={80}
                          required={editLocale === "en"}
                          placeholder={
                            editLocale === "en"
                              ? "e.g. Painting"
                              : enFields.title
                          }
                          className="border-0 shadow-none focus-visible:ring-0 h-8 bg-transparent px-2"
                        />
                      </div>
                    </div>

                    {/* ART ICON PICKER + CUSTOM SVG UPLOAD (SKY) */}
                    <div
                      className="flex flex-col"
                      onMouseEnter={() => setActiveZone("icon")}
                      onMouseLeave={() => setActiveZone(null)}
                    >
                      <div className="flex items-end pl-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${CMS_ZONE_STYLES.sky.tab}`}
                        >
                          {zoneLabels.icon}
                        </span>
                      </div>
                      <div
                        className={`rounded-xl rounded-tl-none border-2 bg-background p-2 flex flex-wrap items-center justify-between gap-2 transition-all ${CMS_ZONE_STYLES.sky.inputBox}`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          {ALLOWED_SERVICE_ICONS.map((iconKey) => {
                            const isSelected =
                              !activeIconUrl && svc.icon === iconKey;
                            return (
                              <button
                                key={iconKey}
                                type="button"
                                title={ICON_LABELS[iconKey]}
                                onClick={() =>
                                  updateServiceIcon(svc.id, iconKey)
                                }
                                className={`h-9 w-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                    : "bg-muted/30 text-muted-foreground border-border hover:text-foreground"
                                }`}
                              >
                                <ServiceIcon icon={iconKey} size={16} />
                              </button>
                            );
                          })}
                        </div>

                        {activeIconUrl ? (
                          <div className="ml-auto inline-flex items-center gap-2 h-9 pl-3 pr-1.5 rounded-lg border-2 border-primary bg-primary/12 text-primary shadow-xs">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={activeIconUrl}
                              alt="Custom SVG"
                              className="w-5 h-5 object-contain"
                            />
                            <span className="text-xs font-bold">
                              {isUk ? "Свій SVG" : "Custom SVG"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomIcon(svc.id)}
                              title={
                                isUk ? "Прибрати SVG" : "Remove custom SVG"
                              }
                              className="p-1 rounded-md hover:bg-primary/20 cursor-pointer"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <label
                            title={
                              isUk
                                ? "Завантажити власну SVG іконку"
                                : "Upload custom .svg icon"
                            }
                            className="ml-auto inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border-2 border-dashed border-primary/60 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors cursor-pointer shrink-0"
                          >
                            <input
                              type="file"
                              accept=".svg,image/svg+xml"
                              className="hidden"
                              onChange={(e) => {
                                handleSvgIconPicked(
                                  svc.id,
                                  e.target.files?.[0],
                                );
                                e.target.value = "";
                              }}
                            />
                            <Upload size={14} />
                            <span>
                              {isUk ? "Завантажити SVG" : "Upload SVG"}
                            </span>
                          </label>
                        )}
                      </div>
                    </div>

                    {/* DESCRIPTION TEXTAREA (EMERALD) */}
                    <div
                      className="flex flex-col flex-1"
                      onMouseEnter={() => setActiveZone("description")}
                      onMouseLeave={() => setActiveZone(null)}
                      onFocus={() => setActiveZone("description")}
                      onBlur={() => setActiveZone(null)}
                    >
                      <div className="flex items-end pl-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-t-lg text-[10px] font-extrabold uppercase tracking-wider border-t border-x ${CMS_ZONE_STYLES.emerald.tab}`}
                        >
                          {zoneLabels.description} (
                          {PUBLIC_LOCALE_META[editLocale].short})
                        </span>
                      </div>
                      <div
                        className={`rounded-xl rounded-tl-none border-2 bg-background p-1.5 flex-1 flex transition-all ${CMS_ZONE_STYLES.emerald.inputBox}`}
                      >
                        <Textarea
                          value={fields.description}
                          onChange={(e) =>
                            updateServiceField(
                              svc.id,
                              "description",
                              e.target.value,
                            )
                          }
                          maxLength={600}
                          placeholder={
                            editLocale === "en"
                              ? "Describe what you offer..."
                              : enFields.description
                          }
                          className="border-0 shadow-none focus-visible:ring-0 bg-transparent px-2 min-h-[96px] flex-1 leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: UPLOAD AREA FOR UP TO 3 PHOTOS */}
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Images size={14} className="text-primary" />
                        {isUk ? "Фото робіт" : "Work Photos"}
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {totalPhotos} / {MAX_SERVICE_SLIDES}
                      </span>
                    </div>

                    {/* 3-SLOT PHOTO GRID */}
                    <div className="grid grid-cols-3 gap-2.5 flex-1 min-h-[120px]">
                      {svc.slides.map((slide) => (
                        <div
                          key={slide.id}
                          className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-muted/30"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={slide.url}
                            alt="Service work"
                            className="w-full h-full object-contain p-1"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveExistingSlide(svc.id, slide.id)
                            }
                            title={isUk ? "Видалити фото" : "Remove photo"}
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-background/90 hover:bg-destructive hover:text-destructive-foreground text-foreground shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}

                      {rowPending.map((pending) => (
                        <div
                          key={pending.id}
                          className="group relative aspect-square rounded-xl overflow-hidden border-2 border-primary/50 bg-muted/30"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={pending.localUrl}
                            alt="Pending upload"
                            className="w-full h-full object-contain p-1"
                          />
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-primary text-primary-foreground text-[9px] font-bold uppercase">
                            {isUk ? "Нове" : "New"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemovePendingSlide(pending.id)}
                            title={isUk ? "Видалити фото" : "Remove photo"}
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-background/90 hover:bg-destructive hover:text-destructive-foreground text-foreground shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}

                      {Array.from({
                        length: Math.max(0, MAX_SERVICE_SLIDES - totalPhotos),
                      }).map((_, slotIdx) => (
                        <label
                          key={`empty-${slotIdx}`}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleFilesPicked(svc, e.dataTransfer.files);
                          }}
                          className={`aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/60 bg-muted/20 hover:bg-muted/40 flex flex-col items-center justify-center gap-1.5 text-center p-2 transition-colors ${
                            isRowPreparing || isSaving
                              ? "opacity-50 pointer-events-none"
                              : "cursor-pointer"
                          }`}
                        >
                          <input
                            type="file"
                            multiple
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            className="hidden"
                            onChange={(e) => {
                              handleFilesPicked(svc, e.target.files);
                              e.target.value = "";
                            }}
                          />
                          {isRowPreparing && slotIdx === 0 ? (
                            <Loader2
                              size={18}
                              className="animate-spin text-primary"
                            />
                          ) : (
                            <Upload size={16} className="text-primary/80" />
                          )}
                          <span className="text-[10px] font-semibold text-muted-foreground leading-tight">
                            {isUk ? "Додати фото" : "Add Photo"}
                          </span>
                        </label>
                      ))}
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      {isUk
                        ? "До 3 фото на послугу • Показуються при натисканні на картку"
                        : "Up to 3 photos per service • Shown in carousel when visitors flip the card"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* COLLAPSIBLE PAGE HEADER, CTA & SEO */}
        <div className="p-4 rounded-2xl border border-border bg-muted/20">
          <button
            type="button"
            onClick={() => setShowPageSettings((prev) => !prev)}
            className="flex items-center justify-between w-full text-xs font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Search size={13} />{" "}
              {isUk
                ? "Заголовок сторінки, кнопка та SEO"
                : "Page Header, Button & SEO"}{" "}
              — {PUBLIC_LOCALE_META[editLocale].short}
            </span>
            <ChevronDown
              size={14}
              className={`transition-transform ${showPageSettings ? "rotate-180" : ""}`}
            />
          </button>

          {showPageSettings && (
            <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-4 animate-in fade-in duration-150">
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {isUk ? "Малий заголовок" : "Top Label"}
                    </label>
                    <Input
                      value={currentPageFields.eyebrow}
                      onChange={(e) =>
                        updatePageField("eyebrow", e.target.value)
                      }
                      maxLength={40}
                      className="bg-background border-input h-9 rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {isUk ? "Головний заголовок" : "Page Heading"}
                    </label>
                    <Input
                      value={currentPageFields.heading}
                      onChange={(e) =>
                        updatePageField("heading", e.target.value)
                      }
                      maxLength={80}
                      className="bg-background border-input h-9 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground block">
                    {isUk ? "Текст перед кнопкою" : "Bottom CTA Prompt"}
                  </label>
                  <Input
                    value={currentPageFields.cta_prompt}
                    onChange={(e) =>
                      updatePageField("cta_prompt", e.target.value)
                    }
                    maxLength={120}
                    className="bg-background border-input h-9 rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {tAdmin.mainEditor.buttonLabel}
                    </label>
                    <Input
                      value={currentPageFields.cta_label}
                      onChange={(e) =>
                        updatePageField("cta_label", e.target.value)
                      }
                      maxLength={40}
                      className="bg-background border-input h-9 rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {tAdmin.mainEditor.opensPage}
                    </label>
                    <Select
                      value={ctaHref}
                      onValueChange={(val) => val && setCtaHref(val)}
                    >
                      <SelectTrigger className="w-full h-9 rounded-xl bg-background font-medium text-foreground">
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

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground block">
                    {tAdmin.mainEditor.seoTitle}
                  </label>
                  <Input
                    value={currentPageFields.seo_title}
                    onChange={(e) =>
                      updatePageField("seo_title", e.target.value)
                    }
                    maxLength={70}
                    className="bg-background border-input h-9 rounded-xl text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground block">
                    {tAdmin.mainEditor.seoDesc}
                  </label>
                  <Textarea
                    value={currentPageFields.seo_description}
                    onChange={(e) =>
                      updatePageField("seo_description", e.target.value)
                    }
                    maxLength={170}
                    className="bg-background border-input rounded-xl text-sm min-h-[104px]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
