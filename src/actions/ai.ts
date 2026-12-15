"use server";

import { GoogleGenAI, Type } from "@google/genai";
import { requireAdmin } from "@/lib/auth";
import {
  AI_FIELD_PROMPTS,
  buildTextPrompt,
  type AiFieldKey,
  type AiMode,
} from "@/lib/ai-prompts";

export async function generateCmsTextAction(input: {
  fieldKey: AiFieldKey;
  mode: AiMode;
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
      model: "gemini-3.5-flash-lite",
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
