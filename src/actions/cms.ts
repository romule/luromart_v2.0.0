"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import {
  normalizeAboutPageContent,
  normalizeMainPageContent,
  type AboutPageContent,
  type MainPageContent,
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
