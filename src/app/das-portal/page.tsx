import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TeoPortalSeite } from "@/components/teo/TeoPortalSeite";
import { istTeo, MARKE, MARKE_WEBSITE_URL } from "@/lib/marke";
import { isStagingDeploy } from "@/lib/staging";

const titel = `Das Portal für Verwaltung, Eigentümer, Mieter und Handwerker | ${MARKE.nameLang}`;
const beschreibung =
  "Alles zu Ihren Häusern an einer Stelle: Aufträge mit Stand und Fotos, Freigaben per Klick, Prüffristen, Budget je Haus, Jahresbericht und Schadenunterlagen. Oder ganz per E-Mail.";

export const metadata: Metadata = istTeo
  ? {
      title: { absolute: titel },
      description: beschreibung,
      alternates: { canonical: `${MARKE_WEBSITE_URL}/das-portal` },
      robots: isStagingDeploy() ? { index: false, follow: false } : { index: true, follow: true },
      openGraph: { type: "website", title: titel, description: beschreibung, url: `${MARKE_WEBSITE_URL}/das-portal` },
    }
  : {};

export default function DasPortalSeite() {
  if (!istTeo) notFound();
  return <TeoPortalSeite />;
}
