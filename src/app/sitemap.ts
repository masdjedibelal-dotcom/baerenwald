import type { MetadataRoute } from "next";
import handwerkerContent from "@/data/handwerker-content.json";
import { LEISTUNGEN, RATGEBER, leistungHref, ratgeberHref } from "@/lib/routes";
import type { HandwerkerContentItem } from "@/lib/handwerker-types";
import { MARKE } from "@/lib/marke";
import { ratgeberPfad, TEO_RATGEBER } from "@/teo/ratgeber/artikel";
import { leistungPfad, TEO_LEISTUNGEN } from "@/teo/leistungen/leistungen";

const BASE = MARKE.portalUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  // Servus TEO: Startseite, eigene Leistungsseiten und Ratgeber (keine Bärenwald-Leistungsseiten)
  if (!MARKE.marketingSeite) {
    return [
      { url: BASE, lastModified: new Date(), changeFrequency: "monthly", priority: 1.0 },
      ...["/so-arbeiten-wir", "/das-portal", "/ueber-uns"].map((pfad) => ({
        url: `${BASE}${pfad}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.9,
      })),
      ...TEO_LEISTUNGEN.map((l) => ({
        url: `${BASE}${leistungPfad(l.slug)}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.9,
      })),
      { url: `${BASE}/ratgeber`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
      ...TEO_RATGEBER.map((a) => ({
        url: `${BASE}${ratgeberPfad(a.slug)}`,
        lastModified: new Date(`${a.aktualisiert}T12:00:00`),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  }
  return [
    // Startseite
    {
      url: BASE,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },

    // Ratgeber-Übersicht
    {
      url: `${BASE}/ratgeber`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },

    // Partner-Übersicht (alle Stadtteile)
    {
      url: `${BASE}/handwerker-muenchen`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },

    // Leistungsseiten
    ...LEISTUNGEN.map((l) => ({
      url: `${BASE}${leistungHref(l.slug)}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),

    // Ratgeber-Artikel
    ...RATGEBER.map((r) => ({
      url: `${BASE}${ratgeberHref(r.slug)}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    // SEO-Partner-Stadtteilseiten (nur Sitemap, keine Nav)
    ...(handwerkerContent as HandwerkerContentItem[]).map((c) => ({
      url: `${BASE}/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),

    // Legal — niedrige Priorität
    {
      url: `${BASE}/impressum`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE}/datenschutz`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${BASE}/agb`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.1,
    },
  ];
}
