import Link from "next/link";
import type { ReactNode } from "react";
import {
  Briefcase,
  Building,
  CalendarClock,
  Droplets,
  FileText,
  Flame,
  KeyRound,
  type LucideIcon,
  Snowflake,
  Wrench,
  Zap,
} from "lucide-react";

import { fotoDa, TeoFoto } from "@/components/teo/TeoFoto";
import { TEO_LINK_ANFRAGE, TeoLogo } from "@/components/teo/TeoRahmen";
import { TeoIcon3D, type TeoIconName } from "@/components/teo/TeoIcon3D";
import { TeoWortSatz } from "@/components/teo/TeoWortSatz";
import { TEO_SITUATIONEN } from "@/lib/funnel/teo-anfrage";
import { RATGEBER_PFAD, ratgeberArtikel, type RatgeberArtikel } from "@/teo/ratgeber/artikel";
import { TeoRatgeberKarte } from "@/teo/ratgeber/TeoRatgeber";
import { SITE_CONFIG } from "@/lib/config";
import { MARKE } from "@/lib/marke";

/**
 * Abschnitte der TEO-Website, die Startseite und Unterseiten teilen
 * (So arbeiten wir, Portal, Über uns). Unterseiten: /so-arbeiten-wir, /das-portal, /ueber-uns.
 */
export const TEO_SEITEN = {
  soArbeitenWir: "/so-arbeiten-wir",
  portal: "/das-portal",
  ueberUns: "/ueber-uns",
} as const;

/* ── Kleine Bausteine ── */

export function TeoPills({ items }: { items: readonly string[] }) {
  return (
    <ul className="tn-pills">
      {items.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}

export function TeoMehr({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p className="tn-mehr">
      <Link href={href}>{children} →</Link>
    </p>
  );
}

export function TeoKopfzeile({ kicker, titel, satz }: { kicker?: string; titel: ReactNode; satz?: ReactNode }) {
  return (
    <div className="tn-kopfzeile">
      {kicker ? <p className="tn-kicker">{kicker}</p> : null}
      <h2>{titel}</h2>
      {satz ? <p className="tn-kopfzeile__satz">{satz}</p> : null}
    </div>
  );
}

/** Kopf einer Unterseite: Brotkrumen, Kicker, Überschrift, ein Satz. */
export function TeoUnterKopf({
  name,
  titel,
  blau,
  satz,
  children,
}: {
  name: string;
  titel: string;
  blau: string;
  satz: string;
  children?: ReactNode;
}) {
  return (
    <section className="tn-unterkopf">
      <div className="teo-innen">
        <nav className="tn-pfad" aria-label="Brotkrumen">
          <Link href="/">Startseite</Link>
          <span aria-hidden="true">/</span>
          <span>{name}</span>
        </nav>
        <p className="tn-kicker">{name}</p>
        <h1>
          {titel}
          <br />
          <span className="ts-blau">{blau}</span>
        </h1>
        <p className="tn-unterkopf__satz">{satz}</p>
        {children}
      </div>
    </section>
  );
}

/* ── Praxisfälle (Startseite: Wasserschaden; So arbeiten wir: alle drei) ── */

export type TeoFallSchritt = { icon: TeoIconName; schritt: string; titel: string; text: string; hv?: string };

export const FALL_WASSERSCHADEN: TeoFallSchritt[] = [
  { icon: "handy", schritt: "Meldung", titel: "Die Mieterin meldet den Schaden digital", text: "Per QR-Code im Treppenhaus, mit Foto. Ohne Anruf, ohne Konto." },
  {
    icon: "regler",
    schritt: "Einordnung",
    titel: "Akutfall, wir fahren direkt raus",
    text: "Wasserschäden haben Sie beim Start als Akutfall festgelegt. Wir warten nicht auf eine Freigabe und vereinbaren sofort einen Termin.",
    hv: "Verwaltung ist informiert",
  },
  { icon: "werkzeugkasten", schritt: "Einsatz", titel: "Wir schicken den Fachbetrieb und koordinieren", text: "Mit Mieterin, Handwerker und bei Bedarf Trocknung, Maler oder Boden." },
  { icon: "kamera", schritt: "Abnahme", titel: "Abnahme mit Handwerker und Mieterin", text: "Mit Fotos und Schadenprotokoll, automatisch dokumentiert." },
  {
    icon: "versicherung",
    schritt: "Abschluss",
    titel: "Sie schließen den Fall ab",
    text: "Dokumentation, Abnahme und Schadenprotokoll liegen bereit. Mit einem Klick an die Versicherung.",
    hv: "Verwaltung entscheidet",
  },
];

export const FALL_WARTUNG: TeoFallSchritt[] = [
  { icon: "anlagen", schritt: "Erfassen", titel: "Wir legen Anlagen und Fristen an", text: "Heizung, Aufzug, Rauchmelder und mehr mit Baujahr und Prüfintervall, je Haus." },
  { icon: "kalender", schritt: "Fällig", titel: "Rechtzeitig entsteht der Auftrag", text: "Vor dem Termin plant sich die Prüfung bei uns ein. Niemand muss daran denken." },
  { icon: "werkzeugkasten", schritt: "Ausführung", titel: "Wir prüfen oder schicken den Fachbetrieb", text: "Mit eigenen Leuten oder einem Prüfdienst aus unserem Netzwerk. Termine mit Mietern stimmen wir ab." },
  { icon: "jahresbericht", schritt: "Nachweis", titel: "Das Protokoll liegt beim Haus", text: "Die nächste Frist ist gesetzt. Im Jahresbericht steht, was geprüft wurde.", hv: "Verwaltung sieht den Nachweis" },
];

export const FALL_SANIERUNG: TeoFallSchritt[] = [
  { icon: "handy", schritt: "Anfrage", titel: "Der Beirat möchte das Dach sanieren", text: "Sie leiten die Anfrage per Mail an uns weiter." },
  { icon: "kamera", schritt: "Begutachtung", titel: "Wir sehen uns das Dach an", text: "Ursache, Umfang und Dringlichkeit, mit Fotos." },
  { icon: "jahresbericht", schritt: "Leistungsverzeichnis", titel: "Ein Leistungsverzeichnis für alle Bieter", text: "Gleiche Positionen und Mengen, damit die Angebote vergleichbar sind." },
  {
    icon: "rechnung",
    schritt: "Vergleichsangebote",
    titel: "Vergleichbare Angebote aus unserem Netzwerk",
    text: "Wir prüfen die Betriebe nach Qualität, Schnelligkeit und Verfügbarkeit. Ein Angebot kommt immer direkt von uns als Generalunternehmer.",
    hv: "Verwaltung empfiehlt der WEG",
  },
  { icon: "headset", schritt: "Beschluss", titel: "Die Versammlung entscheidet", text: "Auf Wunsch sind wir dabei und beantworten Fragen." },
  {
    icon: "werkzeugkasten",
    schritt: "Ausführung",
    titel: "Bauleitung, Abnahme, eine Rechnung",
    text: "Über uns mit einem Vertrag. Oder direkt an den gewählten Betrieb, auf Wunsch mit unserer Bauleitung.",
  },
];

export function TeoFallSchritte({ schritte }: { schritte: TeoFallSchritt[] }) {
  return (
    <ol className="tn-fall">
      {schritte.map((s) => (
        <li key={s.schritt}>
          <span className="tn-fall__icon">
            <TeoIcon3D name={s.icon} size={42} />
          </span>
          <div>
            <p className="tn-fall__schritt">{s.schritt}</p>
            <h3>{s.titel}</h3>
            <p>{s.text}</p>
            {s.hv ? <span className="tn-fall__hv">{s.hv}</span> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── Wer wir sind (bisher „Ein Handwerksbetrieb mit eigener Software“) ── */

const VORTEILE = [
  { bild: "netzwerk", titel: "Eigene Handwerker und Partnernetz", text: "Wir sind keine Vermittlungsplattform: Vieles machen wir mit eigenen Leuten selbst, für alles andere haben wir rund 70 geprüfte Betriebe in München." },
  { bild: "schild", titel: "Gewährleistung durch uns", text: "Ihr Vertragspartner sind immer wir. Wir nehmen jede Arbeit ab. Kommt ein Schaden wieder, reicht ein Klick auf „Wieder aufgetreten“." },
  { bild: "rechnung", titel: "Kein Aufschlag auf die Handwerkerleistung", text: "Sie zahlen den Preis eines Fachbetriebs. Für die Koordination berechnen wir nichts extra." },
] as const;

export function TeoWasTeoIst() {
  return (
    <section className="ts-abschnitt" id="was-teo-ist">
      <div className="teo-innen">
        <h2 className="ts-zentriert-text">Ein Handwerksbetrieb mit eigener Software</h2>
        <p className="ts-warum__satz">
          Den Ablauf von der Meldung bis zur Rechnung haben wir selbst digitalisiert. Deshalb geht bei uns weniger verloren als am Telefon.
        </p>
        <ul className="ts-icons ts-icons--drei ts-icons--blau">
          {VORTEILE.map((f) => (
            <li key={f.titel}>
              <TeoIcon3D name={f.bild} size={72} className="ts-icons__bild" />
              <h3>{f.titel}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TeoKurzGesagt() {
  return (
    <section className="ts-abschnitt ts-abschnitt--satz" aria-label="Kurz gesagt">
      <div className="teo-innen">
        <TeoWortSatz text="Sie geben einen Schaden einmal ab. Um alles Weitere kümmern wir uns, vom Termin bis zur Rechnung." />
      </div>
    </section>
  );
}

/* ── Alles zum Haus an einer Stelle (Funktionen) ── */

const HAUS = [
  { bild: "versicherung", titel: "Schadenunterlagen für die Versicherung", text: "Ablauf, Fotos und Rechnung eines Schadens als fertiges PDF, mit einem Klick." },
  { bild: "jahresbericht", titel: "Jahresbericht für die Versammlung", text: "Alle Vorgänge, Kosten und Prüfungen eines Hauses im Jahr, zum Ausdrucken." },
  { bild: "anlagen", titel: "Anlagen und Prüffristen", text: "Heizung, Aufzug, Rauchmelder und mehr mit Baujahr. Fällige Prüfungen sehen Sie rechtzeitig." },
  { bild: "budget", titel: "Budget je Haus", text: "Sie sehen jederzeit, was beauftragt und was noch frei ist. Die Kosten gibt es als Excel." },
] as const;

export function TeoHausFunktionen() {
  return (
    <section className="ts-abschnitt" id="haus">
      <div className="teo-innen">
        <h2 className="ts-zentriert-text">Alles zum Haus an einer Stelle</h2>
        <ul className="ts-icons ts-icons--vier ts-icons--blau">
          {HAUS.map((h) => (
            <li key={h.titel}>
              <TeoIcon3D name={h.bild} size={72} className="ts-icons__bild" />
              <h3>{h.titel}</h3>
              <p>{h.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Für alle Beteiligten im Haus ── */

const BETEILIGTE = [
  { foto: "hero-verwaltung", icon: Briefcase, titel: "Verwaltung", text: "Alle Häuser auf einer Seite. Freigeben nur, wenn es über Ihre Grenze geht.", alt: "Illustration: Hausverwalter am Laptop" },
  { foto: "rolle-mieter-illu", icon: KeyRound, titel: "Mieter", text: "Melden per QR-Code im Treppenhaus, mit Foto. Ohne Konto. Dort sehen sie auch Mitteilungen der Verwaltung, etwa wenn das Wasser abgestellt wird.", alt: "Illustration: Mieterin scannt den QR-Aushang im Treppenhaus" },
  { foto: "rolle-hausmeister", icon: Wrench, titel: "Handwerker & Hausmeister", text: "Auftrag, Termin und Fotos auf dem Handy. Hausmeister haken ihre Rundgänge ab.", alt: "Illustration: Hausmeister mit Klemmbrett im Innenhof" },
  { foto: "hero-eigentuemer", icon: Building, titel: "Eigentümer", text: "Sehen, was im Haus passiert, mit den Kosten je Haus.", alt: "Illustration: Eigentümerin zuhause mit dem Handy" },
] as const;

export function TeoBeteiligte() {
  return (
    <section className="ts-abschnitt ts-abschnitt--warm" id="rollen">
      <div className="teo-innen">
        <h2 className="ts-zentriert-text">Für alle Beteiligten im Haus</h2>
        <div className="ts-beteiligte">
          <ul className="ts-beteiligte__karten">
            {BETEILIGTE.map((b) => (
              <li key={b.titel}>
                <TeoFoto
                  name={b.foto}
                  alt={b.alt}
                  className="ts-beteiligte__foto"
                  ersatz={
                    fotoDa(b.foto) ? undefined : (
                      <span className="ts-beteiligte__ersatz" aria-hidden="true">
                        <b.icon size={40} strokeWidth={1.4} />
                      </span>
                    )
                  }
                />
                <h3>{b.titel}</h3>
                <p>{b.text}</p>
              </li>
            ))}
          </ul>
          <div className="ts-beteiligte__system">
            <span className="ts-beteiligte__logo" aria-hidden="true">
              <TeoLogo hell />
            </span>
            <p>
              <b>Verbindet alle.</b> Ein Vorgang, ein Stand, für jeden die passende Ansicht.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── So fangen wir an (mit „Was ist bei Ihnen gerade los?“) ── */

export const START = [
  { titel: "Kostenloses Gespräch", text: "Bei Ihnen oder am Telefon. Wir lernen Ihre Häuser kennen und klären, was Sie abgeben möchten." },
  { titel: "Häuser und Grenze anlegen", text: "Wir legen Ihre Objekte an und je Haus den Betrag, bis zu dem wir direkt beauftragen." },
  { titel: "Erster Auftrag", text: "Per E-Mail oder im Portal. Ab dann läuft es." },
] as const;

const SITUATION_ICON: Record<string, LucideIcon> = {
  heizung: Flame,
  wasser: Droplets,
  strom: Zap,
  angebote: FileText,
  pruefungen: CalendarClock,
  hausmeister: KeyRound,
  winter: Snowflake,
  abgeben: Building,
};

export function TeoSoFangenWirAn() {
  return (
    <section className="ts-abschnitt ts-abschnitt--eng ts-abschnitt--warm" id="start">
      <div className="teo-innen">
        <h2 className="ts-zentriert-text">So fangen wir an</h2>
        <ol className="ts-start">
          {START.map((st, i) => (
            <li key={st.titel}>
              <span className="ts-app__nr">{i + 1}</span>
              <h3>{st.titel}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
        <p className="ts-kosten__zeile">
          Für Sie ändert sich nichts, was Sie nicht wollen. Ihre Handwerker und Systeme bleiben. Sie können mit einem Auftrag oder einem Objekt anfangen.
        </p>
        <div className="ts-einstieg">
          <h3 className="ts-einstieg__frage">Was ist bei Ihnen gerade los?</h3>
          <ul className="ts-einstieg__liste">
            {TEO_SITUATIONEN.map((s) => {
              const Icon = SITUATION_ICON[s.id];
              return (
                <li key={s.id}>
                  <Link href={`${TEO_LINK_ANFRAGE}?s=${s.id}`}>
                    {Icon ? (
                      <span className="ts-einstieg__icon" aria-hidden="true">
                        <Icon size={16} strokeWidth={2} />
                      </span>
                    ) : null}
                    {s.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={TEO_LINK_ANFRAGE} className="ts-einstieg__anderes">
                Etwas anderes
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Ratgeber ── */

const RATGEBER_START = ["pruefpflichten-mehrfamilienhaus", "wasserschaden-mehrfamilienhaus", "sanierung-weg-vergleichsangebote"]
  .map(ratgeberArtikel)
  .filter((a): a is RatgeberArtikel => Boolean(a));

export function TeoRatgeberAbschnitt({ warm = true }: { warm?: boolean }) {
  return (
    <section className={`ts-abschnitt${warm ? " ts-abschnitt--warm" : ""}`} id="ratgeber">
      <div className="teo-innen">
        <h2 className="ts-zentriert-text">Ratgeber für Verwaltungen</h2>
        <div className="tr-raster ts-ratgeber">
          {RATGEBER_START.map((a) => (
            <TeoRatgeberKarte key={a.slug} a={a} />
          ))}
        </div>
        <p className="ts-ratgeber__alle">
          <Link href={RATGEBER_PFAD} className="teo-btn teo-btn--rand">
            Alle Beiträge
          </Link>
        </p>
      </div>
    </section>
  );
}

/* ── Abschluss ── */

export function TeoEnde({ titel, blau }: { titel: string; blau: string }) {
  return (
    <>
      <section className="ts-ende" id="kontakt">
        <div className="ts-formen ts-formen--dunkel" aria-hidden="true">
          <span className="ts-formen__blau" />
          <span className="ts-formen__gold" />
          <span className="ts-formen__rot" />
        </div>
        <div className="teo-innen ts-ende__innen">
          <div className="ts-ende__text">
            <h2 className="ts-zweizeilig">
              <span>{titel}</span> <span className="ts-ende__blau">{blau}</span>
            </h2>
            <div className="ts-ende__aktionen">
              <Link href={TEO_LINK_ANFRAGE} className="teo-btn teo-btn--hell">
                Gespräch vereinbaren
              </Link>
              <a className="ts-ende__mail" href={SITE_CONFIG.phoneHref}>
                {MARKE.firma.telefon}
              </a>
              <a className="ts-ende__mail" href={`mailto:${MARKE.firma.email}`}>
                {MARKE.firma.email}
              </a>
            </div>
          </div>
          <TeoFoto name="ende-haeuser" alt="Illustration: Münchner Altbau-Häuserzeile im Abendlicht" className="ts-ende__bild" />
        </div>
      </section>
      <div className="ts-mobil-cta">
        <Link href={TEO_LINK_ANFRAGE} className="teo-btn">
          Gespräch vereinbaren
        </Link>
      </div>
    </>
  );
}
