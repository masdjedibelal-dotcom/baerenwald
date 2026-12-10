import type { Metadata } from "next";

import BaerenwaldLandingClient from "./baerenwald-landing-client";
import { OG_IMAGE } from "@/lib/config";
import { TEO_FAQ, TeoStartseite } from "@/components/teo/TeoStartseite";
import { LeistungenCarousel } from "@/components/ui/LeistungenCarousel";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";
import { HOME_FAQ_ITEMS } from "@/lib/home-content";
import { istTeo, MARKE } from "@/lib/marke";
import { faqSchema } from "@/lib/schema";
import { isStagingDeploy } from "@/lib/staging";

import "@/app/baerenwald-landing.css";

const title =
  "Bärenwald München — Generalunternehmer & Handwerksbetrieb für Umbau und Sanierung";

const description =
  "Bau, Umbau und Sanierung in München: eigene Gewerke, Elektrotechnik unter Meisterleitung und rund 70 Partnerbetriebe. Ein Ansprechpartner von der Besichtigung bis zur Abnahme.";

const teoTitle = `Technischer Dienstleister für Hausverwaltungen in München | ${MARKE.nameLang}`;
const teoDescription =
  "Servus TEO entlastet Hausverwaltungen in München bei der technischen Verwaltung: Schäden, Wartung und Sanierung von der Meldung bis zur Abnahme, mit eigenen Handwerkern, geprüften Partnern und digitalen Abläufen.";

export async function generateMetadata(): Promise<Metadata> {
  if (istTeo) {
    return {
      title: { absolute: teoTitle },
      description: teoDescription,
      robots: isStagingDeploy() ? { index: false, follow: false } : { index: true, follow: true },
      openGraph: {
        title: { absolute: teoTitle },
        description: teoDescription,
        type: "website",
        locale: "de_DE",
        url: MARKE.portalUrl,
        siteName: MARKE.nameLang,
        images: [{ url: OG_IMAGE.url, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt }],
      },
      twitter: {
        card: "summary_large_image",
        title: { absolute: teoTitle },
        description: teoDescription,
        images: [OG_IMAGE.url],
      },
    };
  }
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title: { absolute: title },
      description,
      type: "website",
      images: [
        {
          url: OG_IMAGE.url,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: OG_IMAGE.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: { absolute: title },
      description,
      images: [OG_IMAGE.url],
    },
  };
}

export default function HomePage() {
  if (istTeo) {
    const teoFaqJson = JSON.stringify(faqSchema(TEO_FAQ.map((f) => ({ q: f.frage, a: f.antwort }))));
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: teoFaqJson }} />
        <TeoStartseite />
      </>
    );
  }
  const faqJson = JSON.stringify(faqSchema(HOME_FAQ_ITEMS));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJson }}
      />
      <BaerenwaldLandingClient leistungenSection={<LeistungenCarousel />} />
      <WhatsAppFloat />
    </>
  );
}
