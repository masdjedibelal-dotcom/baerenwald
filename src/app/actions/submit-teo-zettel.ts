"use server";

import { headers } from "next/headers";

import { persistLead } from "@/lib/lead/persist-lead";
import { istTeo } from "@/lib/marke";
import { checkRateLimit } from "@/lib/rate-limit";

export type TeoZettelDaten = {
  verwaltung: string;
  /** Telefon oder E-Mail für Rückfragen */
  kontakt: string;
  sitzung: string;
  fotos: string[];
  datenschutz: boolean;
};

/** Nur Fotos, die über /api/meldung/upload für diese Sitzung hochgeladen wurden. */
function erlaubteFotos(fotos: string[], sitzung: string): string[] {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  if (!base || !/^anfrage-[a-z0-9-]{8,64}$/.test(sitzung)) return [];
  const prefix = `${base}/storage/v1/object/public/`;
  return fotos
    .filter((u) => typeof u === "string" && u.startsWith(prefix) && u.includes(`/meldung/${sitzung}/`))
    .slice(0, 5);
}

/**
 * Servus TEO: Meldezettel per Foto (QR-Code auf dem Haftblock → /zettel).
 * Die Verwaltung fotografiert den ausgefüllten Zettel; im CRM entsteht eine Anfrage mit den Fotos.
 */
export async function submitTeoZettelAction(
  d: TeoZettelDaten
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  if (!istTeo) return { ok: false, error: "Nicht verfügbar." };
  const h = headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
  if (!checkRateLimit(ip, 12, 60 * 60 * 1000, "teo_zettel").allowed) {
    return { ok: false, error: "Zu viele Meldungen. Bitte rufen Sie uns an." };
  }

  const verwaltung = d.verwaltung.trim().slice(0, 200);
  const kontakt = d.kontakt.trim().slice(0, 200);
  if (verwaltung.length < 2) return { ok: false, error: "Bitte geben Sie Ihre Hausverwaltung an." };
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontakt) ? kontakt : "";
  const telefon = email ? "" : kontakt;
  if (!email && telefon.replace(/\D/g, "").length < 6) {
    return { ok: false, error: "Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse für Rückfragen an." };
  }
  if (!d.datenschutz) return { ok: false, error: "Bitte stimmen Sie der Datenschutzerklärung zu." };
  const fotos = erlaubteFotos(d.fotos ?? [], d.sitzung);
  if (fotos.length === 0) return { ok: false, error: "Bitte fotografieren Sie den Meldezettel." };

  const res = await persistLead({
    name: verwaltung,
    email: email || undefined,
    telefon: telefon || undefined,
    notizen: `Meldezettel per Foto (${fotos.length === 1 ? "1 Foto" : `${fotos.length} Fotos`}). Angaben stehen auf dem Zettel.`,
    situation: "reparatur",
    kundentyp: "hausverwaltung",
    kunde_typ: "hausverwaltung",
    firma: verwaltung,
    kanal: "website",
    funnel_quelle: "teo_zettel",
    funnel_daten: {
      leadType: "teo_zettel",
      firma: verwaltung,
      fotos,
    },
  });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, id: res.id };
}
