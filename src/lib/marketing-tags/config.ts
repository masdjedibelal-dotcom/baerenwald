import { istTeo } from "@/lib/marke";

/**
 * Werbe-Tags (nur Servus TEO, nur nach Einwilligung „Marketing“ im Cookie-Hinweis).
 * Leere ID = Tag aus. Die IDs sind öffentlich (stehen ohnehin im Seitenquelltext).
 */
const TEO_TAGS = {
  /** Meta Events Manager → Datensatz „Servus TEO Website“ (Business-Portfolio Servus TEO) */
  metaPixelId: "2389639858492052",
  /** Google Analytics 4 → Konto/Property „Servus TEO“, Webstream servus-teo.de; später ggf. „AW-…“ mit Komma */
  googleTagIds: "G-NKWTM0SNQL",
  /** LinkedIn Campaign Manager → Insight Tag → Partner-ID */
  linkedinPartnerId: "",
};

/** Literal-Zugriff, damit Next die Werte ins Client-Bundle übernimmt. */
const ENV = {
  meta: (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim(),
  google: (process.env.NEXT_PUBLIC_GOOGLE_TAG_IDS ?? "").trim(),
  linkedin: (process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? "").trim(),
};

export const MARKETING_TAGS = {
  metaPixelId: istTeo ? ENV.meta || TEO_TAGS.metaPixelId : "",
  googleTagIds: (istTeo ? ENV.google || TEO_TAGS.googleTagIds : "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  linkedinPartnerId: istTeo
    ? ENV.linkedin || TEO_TAGS.linkedinPartnerId
    : "",
};

export function hasMarketingTags(): boolean {
  return Boolean(
    MARKETING_TAGS.metaPixelId ||
      MARKETING_TAGS.googleTagIds.length ||
      MARKETING_TAGS.linkedinPartnerId
  );
}

/** Für Cookie-Hinweis/Datenschutz: welche Dienste laufen. */
export function marketingTagNamen(): string[] {
  const n: string[] = [];
  if (MARKETING_TAGS.metaPixelId) n.push("Meta-Pixel");
  if (MARKETING_TAGS.googleTagIds.length) n.push("Google-Tag");
  if (MARKETING_TAGS.linkedinPartnerId) n.push("LinkedIn Insight Tag");
  return n;
}
