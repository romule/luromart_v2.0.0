"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  normalizeAboutPageContent,
  normalizeMainPageContent,
  normalizeServicesPageContent,
  type AboutPageContent,
  type MainPageContent,
  type ServicesPageContent,
} from "@/lib/site-content";

export async function saveMainPageContentAction(
  payload: Partial<MainPageContent>,
) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const normalized = normalizeMainPageContent(payload);

  if (normalized.title.length > 100) {
    return { error: "Main header must be 100 characters or fewer." };
  }
  if (normalized.subtitle.length > 180) {
    return { error: "Sub-header must be 180 characters or fewer." };
  }
  if (normalized.cta_label.length > 40) {
    return { error: "Button label must be 40 characters or fewer." };
  }

  // Validate background URL protocol
  try {
    const parsedUrl = new URL(normalized.bg_image_url);
    if (parsedUrl.protocol !== "https:") {
      return { error: "Background image URL must use HTTPS." };
    }
  } catch {
    return { error: "Invalid background image URL." };
  }

  // Validate storage path prefix if custom uploaded
  if (
    normalized.bg_image_path &&
    !normalized.bg_image_path.startsWith("main/")
  ) {
    return { error: "Invalid media storage path." };
  }

  // Read old storage path so we can clean it up after a successful swap
  const { data: existingRow } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "main")
    .maybeSingle();

  const oldPath =
    existingRow?.content &&
    typeof existingRow.content === "object" &&
    typeof (existingRow.content as Record<string, unknown>).bg_image_path ===
      "string"
      ? ((existingRow.content as Record<string, unknown>)
          .bg_image_path as string)
      : null;

  const { error: upsertError } = await supabase.from("site_pages").upsert(
    {
      slug: "main",
      content: normalized,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" },
  );

  if (upsertError) {
    return {
      error: upsertError.message || "Failed to save Main Page settings.",
    };
  }

  // Delete previous custom background file from Storage so no orphan files accumulate
  if (oldPath && oldPath !== normalized.bg_image_path) {
    const { error: removeError } = await supabase.storage
      .from("site-media")
      .remove([oldPath]);
    if (removeError) {
      console.error("[saveMainPageContentAction cleanup]", removeError.message);
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, content: normalized };
}

export async function saveAboutPageContentAction(
  payload: Partial<AboutPageContent>,
) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const normalized = normalizeAboutPageContent(payload);

  if (normalized.heading.length > 100) {
    return { error: "Heading must be 100 characters or fewer." };
  }
  if (normalized.bio.length > 4000) {
    return { error: "Biography must be 4000 characters or fewer." };
  }
  if (normalized.cta_label.length > 40) {
    return { error: "Button label must be 40 characters or fewer." };
  }

  if (normalized.portrait_url) {
    try {
      const parsedUrl = new URL(normalized.portrait_url);
      if (parsedUrl.protocol !== "https:") {
        return { error: "Portrait image URL must use HTTPS." };
      }
    } catch {
      return { error: "Invalid portrait image URL." };
    }
  }

  if (
    normalized.portrait_path &&
    !normalized.portrait_path.startsWith("about/")
  ) {
    return { error: "Invalid media storage path." };
  }

  const { data: existingRow } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "about")
    .maybeSingle();

  const oldPath =
    existingRow?.content &&
    typeof existingRow.content === "object" &&
    typeof (existingRow.content as Record<string, unknown>).portrait_path ===
      "string"
      ? ((existingRow.content as Record<string, unknown>)
          .portrait_path as string)
      : null;

  const { error: upsertError } = await supabase.from("site_pages").upsert(
    {
      slug: "about",
      content: normalized,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" },
  );

  if (upsertError) {
    return {
      error: upsertError.message || "Failed to save About Me settings.",
    };
  }

  if (oldPath && oldPath !== normalized.portrait_path) {
    const { error: removeError } = await supabase.storage
      .from("site-media")
      .remove([oldPath]);
    if (removeError) {
      console.error(
        "[saveAboutPageContentAction cleanup]",
        removeError.message,
      );
    }
  }

  revalidatePath("/about");
  revalidatePath("/admin");
  return { success: true, content: normalized };
}

export async function saveServicesPageContentAction(
  payload: Partial<ServicesPageContent>,
) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const normalized = normalizeServicesPageContent(payload);

  if (normalized.services.length === 0) {
    return { error: "Please keep at least one service card." };
  }
  if (normalized.services.length > 24) {
    return { error: "You can add up to 24 services." };
  }

  for (const svc of normalized.services) {
    if (svc.translations.en.title.length > 80) {
      return { error: "Service titles must be 80 characters or fewer." };
    }
    if (svc.translations.en.description.length > 600) {
      return { error: "Service descriptions must be 600 characters or fewer." };
    }
    if (svc.slides.length > 3) {
      return { error: "Each service can have at most 3 photos." };
    }
    if (svc.custom_icon_url) {
      try {
        const parsedIconUrl = new URL(svc.custom_icon_url);
        if (parsedIconUrl.protocol !== "https:") {
          return { error: "Custom icon URL must use HTTPS." };
        }
      } catch {
        return { error: "Invalid custom icon URL." };
      }
    }
    if (
      svc.custom_icon_path &&
      !svc.custom_icon_path.startsWith("services/icons/")
    ) {
      return { error: "Invalid custom icon storage path." };
    }
    for (const slide of svc.slides) {
      try {
        const parsedUrl = new URL(slide.url);
        if (parsedUrl.protocol !== "https:") {
          return { error: "Slide image URLs must use HTTPS." };
        }
      } catch {
        return { error: "Invalid slide image URL." };
      }
      if (slide.path && !slide.path.startsWith("services/")) {
        return { error: "Invalid slide storage path." };
      }
    }
  }

  // Read existing slide paths so removed images are cleaned up from Storage
  const { data: existingRow } = await supabase
    .from("site_pages")
    .select("content")
    .eq("slug", "services")
    .maybeSingle();

  const oldNormalized = existingRow?.content
    ? normalizeServicesPageContent(existingRow.content)
    : null;

  const oldPaths = new Set<string>();
  if (oldNormalized) {
    for (const svc of oldNormalized.services) {
      if (svc.custom_icon_path) oldPaths.add(svc.custom_icon_path);
      for (const slide of svc.slides) {
        if (slide.path) oldPaths.add(slide.path);
      }
    }
  }

  const nextPaths = new Set<string>();
  for (const svc of normalized.services) {
    if (svc.custom_icon_path) nextPaths.add(svc.custom_icon_path);
    for (const slide of svc.slides) {
      if (slide.path) nextPaths.add(slide.path);
    }
  }

  const { error: upsertError } = await supabase.from("site_pages").upsert(
    {
      slug: "services",
      content: normalized,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" },
  );

  if (upsertError) {
    return {
      error: upsertError.message || "Failed to save Services page settings.",
    };
  }

  const pathsToRemove = Array.from(oldPaths).filter((p) => !nextPaths.has(p));
  if (pathsToRemove.length > 0) {
    const { error: removeError } = await supabase.storage
      .from("site-media")
      .remove(pathsToRemove);
    if (removeError) {
      console.error(
        "[saveServicesPageContentAction cleanup]",
        removeError.message,
      );
    }
  }

  revalidatePath("/services");
  revalidatePath("/admin");
  return { success: true, content: normalized };
}
