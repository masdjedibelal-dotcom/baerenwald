/**
 * Leistungen, die eine Verwaltung bei TEO anfragen kann (ohne Preis, individuell).
 * Eine Liste für Website (Kacheln → Kontaktformular mit Thema) und Arbeitsplatz („+“ → Leistung anfragen).
 */
export type TeoPaketId =
  | "objekt-check"
  | "vergleichsangebote"
  | "schaden"
  | "kleinreparatur"
  | "wohnungswechsel"
  | "wartung"
  | "hausmeister"
  | "winterdienst";

export type TeoPaket = {
  id: TeoPaketId;
  titel: string;
  satz: string;
  /** Lucide-Icon-Name (Website) */
  icon: "search-check" | "files" | "droplets" | "wrench" | "key-round" | "calendar-check" | "sparkles" | "snowflake";
  /** Gewerk-Bereich für die Anfrage im CRM */
  bereich: string;
};

export const TEO_PAKETE: TeoPaket[] = [
  { id: "objekt-check", titel: "Objektbegehung", satz: "Wir gehen mit Ihnen durchs Haus und beraten Sie, was sich reparieren oder verbessern lässt. Zum Kennenlernen kostenlos.", icon: "search-check", bereich: "sonstiges" },
  { id: "vergleichsangebote", titel: "Vergleichsangebote", satz: "Für Sanierung und größere Maßnahmen: Wir holen vergleichbare Angebote aus unserem Partnernetz ein.", icon: "files", bereich: "sonstiges" },
  { id: "schaden", titel: "Schaden beheben", satz: "Vom Rohrbruch bis zum Heizungsausfall, mit Fotos und Unterlagen für die Versicherung.", icon: "droplets", bereich: "sanitaer" },
  { id: "kleinreparatur", titel: "Kleinreparaturen", satz: "Klingel, Tür, Licht: schnell erledigt, ohne viele Anrufe.", icon: "wrench", bereich: "sonstiges" },
  { id: "wohnungswechsel", titel: "Wohnungswechsel", satz: "Übergabe, Malern, Reparaturen, damit die Wohnung wieder vermietet werden kann.", icon: "key-round", bereich: "maler" },
  { id: "wartung", titel: "Pflichtwartungen", satz: "Heizung, Rauchmelder, Prüffristen: wir denken daran.", icon: "calendar-check", bereich: "heizung" },
  { id: "hausmeister", titel: "Hausmeister & Reinigung", satz: "Regelmäßig im Haus, Treppenhaus und Außenanlagen gepflegt.", icon: "sparkles", bereich: "sonstiges" },
  { id: "winterdienst", titel: "Winterdienst & Garten", satz: "Räumen, streuen, Grünpflege, fest vereinbart.", icon: "snowflake", bereich: "sonstiges" },
];

export const teoPaket = (id: string | null | undefined) => TEO_PAKETE.find((p) => p.id === id) ?? null;
