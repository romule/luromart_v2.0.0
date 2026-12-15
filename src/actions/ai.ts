"use server";

import { GoogleGenAI, Type } from "@google/genai";
import { requireAdmin } from "@/lib/auth";
import {
  AI_FIELD_PROMPTS,
  buildTextPrompt,
  type AiFieldKey,
  type AiMode,
} from "@/lib/ai-prompts";
import {
  PUBLIC_LOCALES,
  PUBLIC_LOCALE_META,
  type PublicLocale,
} from "@/i18n/config";
import type { MainPageLocalizedFields } from "@/lib/site-content";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

export async function generateCmsTextAction(input: {
  fieldKey: AiFieldKey;
  mode: AiMode;
  targetLocale?: PublicLocale;
  currentText?: string;
  extraContext?: string;
}): Promise<{ suggestions?: string[]; error?: string }> {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  if (!AI_FIELD_PROMPTS[input.fieldKey]) {
    return { error: "Unsupported field type." };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      error:
        "GEMINI_API_KEY is not set yet. Add it to .env.local (and Vercel) to use the Magic helper.",
    };
  }

  const { prompt } = buildTextPrompt(input);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: input.mode === "polish" ? 0.6 : 0.9,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const rawText = response.text?.trim() || "[]";
    const parsed = JSON.parse(rawText);

    if (!Array.isArray(parsed)) {
      return { error: "AI returned an unexpected format. Please try again." };
    }

    const suggestions = parsed
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean)
      .slice(0, 6);

    if (suggestions.length === 0) {
      return { error: "No suggestions were generated. Please try again." };
    }

    return { suggestions };
  } catch (err: any) {
    console.error("[generateCmsTextAction]", err);
    return {
      error:
        err?.message || "Could not reach Gemini right now. Please try again.",
    };
  }
}

export async function translateMainPageFieldsAction(input: {
  sourceLocale: PublicLocale;
  fields: MainPageLocalizedFields;
}): Promise<{
  translations?: Record<PublicLocale, MainPageLocalizedFields>;
  error?: string;
}> {
  const { error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      error:
        "GEMINI_API_KEY is not set yet. Add it to .env.local (and Vercel) to use Auto-Translate.",
    };
  }

  const targetLocales = PUBLIC_LOCALES.filter((l) => l !== input.sourceLocale);
  const sourceLangName = PUBLIC_LOCALE_META[input.sourceLocale].label;

  const prompt = [
    "You are a professional fine-art gallery translator for Luromart Studio by Liudmyla Romashchenko (Halifax, Nova Scotia).",
    `Translate the following homepage fields from ${sourceLangName} (or whatever language the artist wrote them in—including Ukrainian or Russian) into natural, refined, gallery-grade copy for each target language: ${targetLocales.map((l) => `${l} (${PUBLIC_LOCALE_META[l].label})`).join(", ")}.`,
    "Rules:",
    "- Keep headlines short and timeless, sub-headers rhythmic, and button labels 2-4 words.",
    "- If seo_title or seo_description is empty in the source, return an empty string for that field.",
    "- Never add quotes, markdown, or explanations.",
    `Source JSON:\n${JSON.stringify(input.fields)}`,
  ].join("\n");

  const localizedFieldsSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      subtitle: { type: Type.STRING },
      cta_label: { type: Type.STRING },
      seo_title: { type: Type.STRING },
      seo_description: { type: Type.STRING },
    },
    required: [
      "title",
      "subtitle",
      "cta_label",
      "seo_title",
      "seo_description",
    ],
  };

  const properties: Record<string, typeof localizedFieldsSchema> = {};
  for (const loc of targetLocales) {
    properties[loc] = localizedFieldsSchema;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties,
          required: targetLocales,
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    const result = {} as Record<PublicLocale, MainPageLocalizedFields>;

    for (const loc of PUBLIC_LOCALES) {
      if (loc === input.sourceLocale) {
        result[loc] = { ...input.fields };
      } else {
        const item = parsed?.[loc] || {};
        result[loc] = {
          title: typeof item.title === "string" ? item.title.trim() : "",
          subtitle:
            typeof item.subtitle === "string" ? item.subtitle.trim() : "",
          cta_label:
            typeof item.cta_label === "string" ? item.cta_label.trim() : "",
          seo_title:
            typeof item.seo_title === "string" ? item.seo_title.trim() : "",
          seo_description:
            typeof item.seo_description === "string"
              ? item.seo_description.trim()
              : "",
        };
      }
    }

    return { translations: result };
  } catch (err: any) {
    console.error("[translateMainPageFieldsAction]", err);
    return {
      error:
        err?.message || "Could not auto-translate right now. Please try again.",
    };
  }
}
