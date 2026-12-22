"use server";

import { requireAdmin } from "@/lib/auth";
import { PUBLIC_LOCALES, type PublicLocale } from "@/i18n/config";

const DEEPL_TARGET_LANG: Record<PublicLocale, string> = {
  en: "EN-US",
  uk: "UK",
  pl: "PL",
  ru: "RU",
};

async function translateBatch(
  texts: string[],
  targetLang: string,
  apiKey: string,
): Promise<string[]> {
  const endpoint = apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: texts,
      target_lang: targetLang,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `DeepL error (${res.status}): ${errText || res.statusText}`,
    );
  }

  const data = (await res.json()) as {
    translations?: Array<{ text: string }>;
  };

  if (!data.translations || data.translations.length !== texts.length) {
    throw new Error("Unexpected response from DeepL.");
  }

  return data.translations.map((t) => t.text.trim());
}

/**
 * Translates any string-valued object/interface from `sourceLocale` into all 4 public locales.
 * Empty string fields stay empty.
 */
export async function translateFieldsAction<
  T extends { [K in keyof T]: string },
>(
  sourceLocale: PublicLocale,
  fields: T,
): Promise<{
  translations?: Record<PublicLocale, T>;
  error?: string;
}> {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const apiKey = process.env.DEEPL_API_KEY?.trim();
  if (!apiKey) {
    return {
      error:
        "DEEPL_API_KEY is not set. Add it to .env.local (and Vercel) and restart the dev server.",
    };
  }

  const keys = Object.keys(fields) as Array<keyof T>;
  const nonEmptyEntries = keys
    .map((k) => ({ key: k, value: (fields[k] || "").trim() }))
    .filter((entry) => entry.value.length > 0);

  if (nonEmptyEntries.length === 0) {
    return { error: "Type some text first before translating." };
  }

  const targetLocales = PUBLIC_LOCALES.filter((loc) => loc !== sourceLocale);
  const sourceTexts = nonEmptyEntries.map((e) => e.value);

  try {
    const results = await Promise.all(
      targetLocales.map(async (loc) => {
        const translated = await translateBatch(
          sourceTexts,
          DEEPL_TARGET_LANG[loc],
          apiKey,
        );
        const mapped = { ...fields };
        for (const k of keys) {
          mapped[k] = "" as T[keyof T];
        }
        nonEmptyEntries.forEach((entry, idx) => {
          mapped[entry.key] = translated[idx] as T[keyof T];
        });
        return [loc, mapped] as const;
      }),
    );

    const translations = {} as Record<PublicLocale, T>;
    translations[sourceLocale] = { ...fields };
    for (const [loc, mapped] of results) {
      translations[loc] = mapped;
    }

    return { translations };
  } catch (err: any) {
    console.error("[translateFieldsAction]", err);
    return {
      error: err?.message || "Could not translate right now. Please try again.",
    };
  }
}
