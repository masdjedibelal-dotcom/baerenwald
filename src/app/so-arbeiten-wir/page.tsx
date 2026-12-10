import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TeoSoArbeitenWir } from "@/components/teo/TeoSoArbeitenWir";
import { istTeo, MARKE, MARKE_WEBSITE_URL } from "@/lib/marke";
import { isStagingDeploy } from "@/lib/staging";

const titel = `So arbeiten wir: Ablauf, Regeln und Praxisfälle | ${MARKE.nameLang}`;
const beschreibung =
  "Wie Hausverwaltungen mit teo arbeiten: einmal Häuser und Regeln festlegen, dann übernehmen wir Schäden, Wartung und Sanierung. Mit Praxisfällen von Wasserschaden bis Vergleichsangebote.";

export const metadata: Metadata = istTeo
  ? {
      title: { absolute: titel },
      description: beschreibung,
      alternates: { canonical: `${MARKE_WEBSITE_URL}/so-arbeiten-wir` },
      robots: isStagingDeploy() ? { index: false, follow: false } : { index: true, follow: true },
      openGraph: { type: "website", title: titel, description: beschreibung, url: `${MARKE_WEBSITE_URL}/so-arbeiten-wir` },
    }
  : {};

export default function SoArbeitenWirSeite() {
  if (!istTeo) notFound();
  return <TeoSoArbeitenWir />;
}
