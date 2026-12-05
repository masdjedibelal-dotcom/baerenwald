import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TeoZettel } from "@/components/teo/TeoZettel";
import { istTeo } from "@/lib/marke";

export const metadata: Metadata = {
  title: "Vorgang melden",
  description: "Meldezettel fotografieren und senden. Wir kümmern uns um den Rest.",
  robots: { index: false, follow: false },
};

/** Servus TEO: Ziel des QR-Codes auf dem Meldezettel-Block. */
export default function ZettelPage() {
  if (!istTeo) notFound();
  return <TeoZettel />;
}
