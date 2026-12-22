import { PUBLIC_LOCALE_META, type PublicLocale } from "@/i18n/config";

export type AiFieldKey =
  | "main.title"
  | "main.subtitle"
  | "main.cta_label"
  | "main.seo_title"
  | "main.seo_description"
  | "about.heading"
  | "about.bio"
  | "about.cta_label"
  | "services.heading"
  | "services.description"
  | "portfolio.title"
  | "portfolio.description"
  | "contacts.heading";

export type AiMode = "brainstorm" | "polish";

interface FieldPromptConfig {
  label: string;
  role: string;
  constraints: string;
  count: number;
}

const STUDIO_CONTEXT =
  "Brand: Luromart Studio by Liudmyla Romashchenko, a Ukrainian fine-art painter, illustrator, and art teacher based in Halifax, Nova Scotia, Canada. Tone: warm, refined, authentic gallery-grade copy—never robotic, cheesy, or salesy.";

export const AI_FIELD_PROMPTS: Record<AiFieldKey, FieldPromptConfig> = {
  "main.title": {
    label: "Main Header",
    role: "Homepage hero centerpiece headline.",
    constraints:
      "2 to 5 words max. Clean, timeless, memorable. No quotes, no emojis, no exclamation marks.",
    count: 5,
  },
  "main.subtitle": {
    label: "Sub-Header",
    role: "Short tagline directly under the homepage headline.",
    constraints:
      "3 to 10 words max. Crisp, poetic or rhythmic (e.g., 'Painter. Artist. Designer.'). No quotes or emojis.",
    count: 5,
  },
  "main.cta_label": {
    label: "Button Text",
    role: "Primary homepage call-to-action button.",
    constraints:
      "2 to 4 words max, uppercase-friendly, inviting and clear. No punctuation.",
    count: 5,
  },
  "main.seo_title": {
    label: "Google Search Title",
    role: "SEO <title> tag for the homepage.",
    constraints:
      "50 to 60 characters max. Naturally include Liudmyla Romashchenko / Luromart Studio and Halifax artist or paintings.",
    count: 5,
  },
  "main.seo_description": {
    label: "Google Search Description",
    role: "SEO meta description for the homepage.",
    constraints:
      "135 to 155 characters. Put the key value in the first 120 characters. Naturally mention original paintings, custom portraits, and Halifax, Nova Scotia.",
    count: 5,
  },
  "about.heading": {
    label: "About Heading",
    role: "Section heading for the About Me page.",
    constraints: "2 to 5 words max. Warm and personal.",
    count: 5,
  },
  "about.bio": {
    label: "Artist Biography",
    role: "Artist story on the About Me page.",
    constraints:
      "2 short, natural paragraphs separated by a blank line. Warm, personal, authentic voice.",
    count: 3,
  },
  "about.cta_label": {
    label: "About Button",
    role: "Button at the bottom of the About Me page.",
    constraints: "2 to 4 words max.",
    count: 5,
  },
  "services.heading": {
    label: "Service Title",
    role: "Title for a service offering.",
    constraints: "2 to 5 words max.",
    count: 5,
  },
  "services.description": {
    label: "Service Description",
    role: "Short description of an art service or commission.",
    constraints: "1 to 2 clear, inviting sentences.",
    count: 4,
  },
  "portfolio.title": {
    label: "Artwork Title",
    role: "Gallery title for a painting.",
    constraints: "2 to 6 words max. Evocative, gallery-ready.",
    count: 5,
  },
  "portfolio.description": {
    label: "Artwork Description",
    role: "Short note about a painting for the portfolio lightbox.",
    constraints: "1 to 2 sentences. Refined and natural.",
    count: 4,
  },
  "contacts.heading": {
    label: "Contacts Heading",
    role: "Heading on the Contacts page.",
    constraints: "2 to 5 words max. Friendly and welcoming.",
    count: 5,
  },
};

export function buildTextPrompt(params: {
  fieldKey: AiFieldKey;
  mode: AiMode;
  targetLocale?: PublicLocale;
  currentText?: string;
  extraContext?: string;
}): { prompt: string; count: number } {
  const cfg = AI_FIELD_PROMPTS[params.fieldKey];
  const targetLocale = params.targetLocale || "en";
  const targetLangName = PUBLIC_LOCALE_META[targetLocale].label;
  const draft = (params.currentText || "").trim();
  const contextLine = params.extraContext?.trim()
    ? `Page context: ${params.extraContext.trim()}`
    : "";

  const taskInstruction =
    params.mode === "polish" && draft
      ? `The artist wrote this rough draft (it may be in English, Ukrainian, Russian, or Polish): "${draft}". Polish, refine, or translate it into ${cfg.count} natural, gallery-grade ${targetLangName} variations while keeping her original meaning and voice.`
      : `Generate ${cfg.count} fresh, distinct ${targetLangName} options for this field.${draft ? ` Current text for reference (offer fresh alternatives in ${targetLangName}): "${draft}".` : ""}`;

  const prompt = [
    STUDIO_CONTEXT,
    `Target Output Language: ${targetLangName} (STRICTLY output only in ${targetLangName}).`,
    `Field: ${cfg.label} — ${cfg.role}`,
    `Rules: ${cfg.constraints}`,
    contextLine,
    taskInstruction,
    `Return ONLY a JSON array of ${cfg.count} plain strings in ${targetLangName}. No markdown, no numbering, no explanations.`,
  ]
    .filter(Boolean)
    .join("\n");

  return { prompt, count: cfg.count };
}
