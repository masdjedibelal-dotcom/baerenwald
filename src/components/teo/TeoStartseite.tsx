import Link from "next/link";
import { TeoAblaufKarte } from "@/components/teo/TeoAblaufKarte";
import {
  FALL_WASSERSCHADEN,
  TEO_SEITEN,
  TeoEnde,
  TeoFallSchritte,
  TeoKopfzeile,
  TeoMehr,
  TeoPills,
  TeoRatgeberAbschnitt,
} from "@/components/teo/TeoAbschnitte";
import { TeoEffekte } from "@/components/teo/TeoEffekte";
import { TeoFoto } from "@/components/teo/TeoFoto";
import { TeoIcon3D, type TeoIconName } from "@/components/teo/TeoIcon3D";
import { TEO_LINK_ANFRAGE, TeoRahmen } from "@/components/teo/TeoRahmen";
import { leistungPfad } from "@/teo/leistungen/leistungen";

import "@/app/teo-start.css";

/** Wer wir sind: vier Punkte, ausführlich auf /ueber-uns. */
const WER = [
  { bild: "netzwerk", titel: "Eigene Handwerker und Partnernetz", text: "Vieles machen wir selbst, für alles andere haben wir rund 70 geprüfte Betriebe in München. Wir vermitteln nicht." },
  { bild: "schild", titel: "Ein Vertrag, eine Gewährleistung", text: "Ihr Vertragspartner sind immer wir, auch wenn mehrere Gewerke beteiligt sind." },
  { bild: "handy", titel: "Digitale Abläufe", text: "Meldung, Termin, Fotos und Rechnung werden automatisch dokumentiert." },
  { bild: "rechnung", titel: "Preis eines Fachbetriebs", text: "Kein Aufschlag auf die Handwerkerleistung, keine versteckten Kosten." },
] as const satisfies readonly { bild: TeoIconName; titel: string; text: string }[];

/** Was wir übernehmen: vier Bereiche mit Bisher / Mit TEO, Leistungen als Pills, Link zur Vertiefung. */
const BEREICHE = [
  {
    bild: "schraubenschluessel",
    titel: "Schäden & Reparaturen",
    beispiele: "Rohrbruch · Heizungsausfall · Klingel defekt",
    bisher: "Betriebe suchen, Angebote anfordern, hinterhertelefonieren und zwischen Mieter, Eigentümer und Handwerker vermitteln.",
    teo: "Eine Meldung, egal ob von Mieter, Eigentümer oder Ihnen. Wir erledigen alles bis zur Abnahme, digital und für alle einsehbar.",
    leistungen: ["Sanitär", "Heizung", "Elektro", "Fenster & Türen", "Schlüsseldienst", "Notdienst", "Schadenprotokoll", "Versicherungsunterlagen"],
    href: leistungPfad("wasserschaden-mehrfamilienhaus-muenchen"),
  },
  {
    bild: "kalender",
    titel: "Wartung & Prüfpflichten",
    beispiele: "Rauchmelder · Heizungswartung · Aufzugsprüfung",
    bisher: "Fristen pflegen, den Überblick behalten und Servicefirmen koordinieren.",
    teo: "Alles einmal eingetragen und immer im Blick. Auf Wunsch übernehmen wir die Dienstleister direkt.",
    leistungen: ["Objekt-Check", "Anlagen & Baujahre", "Prüffristen", "Rauchmelder", "Heizungswartung", "Aufzug", "Hausmeister", "Winterdienst", "Reinigung & Garten"],
    href: leistungPfad("wartung-pruefpflichten-wohnanlage"),
  },
  {
    bild: "farbrolle",
    titel: "Sanierung & Modernisierung",
    beispiele: "Dach · Fassade · Bad · Leitungen",
    bisher: "Vergleichsangebote anfragen, Angebote und Leistungsverzeichnisse aufbereiten, Empfehlung für die Eigentümer schreiben.",
    teo: "Ein Ansprechpartner. Vergleichsangebote und Empfehlung aus einer Hand, für die Eigentümer verständlich aufbereitet.",
    leistungen: ["Begutachtung", "Leistungsverzeichnis", "Vergleichsangebote", "Dach", "Fassade", "Bad & Leitungen", "Bauleitung", "Gewährleistung"],
    href: leistungPfad("sanierung-mehrfamilienhaus-muenchen"),
  },
  {
    bild: "jahresbericht",
    titel: "Versammlung & Berichte",
    beispiele: "Jahresbericht · Kosten je Haus · Statistiken",
    bisher: "Zahlen sammeln, Unterlagen und Berichte selbst pflegen und aufbereiten.",
    teo: "Alles im Portal gepflegt. Der Bericht für die Eigentümerversammlung entsteht mit einem Klick.",
    leistungen: ["Jahresbericht", "Kosten je Haus", "Budget", "Statistiken", "Schadenhistorie", "Excel-Export"],
    href: TEO_SEITEN.portal,
  },
] as const satisfies readonly { bild: TeoIconName; titel: string; beispiele: string; bisher: string; teo: string; leistungen: readonly string[]; href: string }[];

/** Drei Startschritte (ausführlich auf /so-arbeiten-wir). */
const STARTSCHRITTE = [
  { titel: "Kennenlernen", text: "Kostenlos, bei Ihnen oder am Telefon. Wir klären, was Sie abgeben möchten." },
  { titel: "Häuser und Regeln festlegen", text: "Je Haus die Freigabegrenze und welche Schäden Akutfälle sind." },
  { titel: "Fälle kommen an", text: "Von Mietern, Eigentümern oder Ihnen. Ab dann übernehmen wir." },
] as const;

/** Rollen kurz (ausführlich auf /das-portal). */
const ROLLEN = [
  { foto: "hero-verwaltung", titel: "Verwaltung", pills: ["Alle Häuser", "Freigaben", "Budget je Haus", "Jahresbericht"], alt: "Illustration: Hausverwalter am Laptop" },
  { foto: "hero-eigentuemer", titel: "Eigentümer & Beirat", pills: ["Stand der Aufträge", "Kosten", "Vergleichsangebote"], alt: "Illustration: Eigentümerin zuhause mit dem Handy" },
  { foto: "rolle-mieter-illu", titel: "Mieter", pills: ["Melden per QR-Code", "Termine", "Mitteilungen"], alt: "Illustration: Mieterin scannt den QR-Aushang im Treppenhaus" },
  { foto: "rolle-hausmeister", titel: "Handwerker & Hausmeister", pills: ["Aufträge", "Fotos", "Rundgänge"], alt: "Illustration: Hausmeister mit Klemmbrett im Innenhof" },
] as const;

/** Was die Verwaltung davon hat. */
const NUTZEN = [
  { bild: "headset", titel: "Zeitgewinn", text: "Fälle kommen direkt bei uns an. Handwerker, Termine und Rückfragen laufen über uns. Sie entscheiden nur, wenn es über Ihre Freigabegrenze geht." },
  { bild: "handy", titel: "Zufriedene Eigentümer und Mieter", text: "Mieter melden einfach im Haus und bekommen schnell einen Termin. Eigentümer sehen Stand und Kosten selbst. Das spart Ihnen Beschwerden und Nachfragen." },
  { bild: "budget", titel: "Wachstum", text: "Liegt die Technik bei uns, betreut jeder Verwalter mehr Häuser. Mit sauberen Berichten überzeugen Sie in jeder Versammlung und bei neuen Objekten." },
] as const satisfies readonly { bild: TeoIconName; titel: string; text: string }[];

export const TEO_FAQ = [
  {
    frage: "Was macht teo genau?",
    antwort:
      "Wir sind der technische Dienstleister für Hausverwaltungen in München. Sie geben uns Schäden, Wartungen und Sanierungen. Wir erledigen sie mit eigenen Handwerkern oder geprüften Partnerbetrieben, von der Meldung bis zur Abnahme. Sie haben einen Ansprechpartner und bekommen eine Rechnung.",
  },
  {
    frage: "Wir haben schon Handwerker. Warum teo?",
    antwort:
      "Ihre Handwerker bleiben. Viele Verwaltungen geben uns zuerst, was liegen bleibt: Aufträge mit mehreren Gewerken, Notfälle am Abend oder eine Sanierung mit Vergleichsangeboten.",
  },
  {
    frage: "Was kostet das?",
    antwort:
      "Reparatur, Wartung und Sanierung zum Preis eines Fachbetriebs, ohne Aufschlag auf die Handwerkerleistung. Vergleichsangebote mit einheitlichem Leistungsverzeichnis gibt es als Pauschale auf Anfrage, verrechnet, wenn wir ausführen. Provisionen von Handwerkern nehmen wir nicht.",
  },
  {
    frage: "Wer ist unser Vertragspartner, wer haftet?",
    antwort: "Wir. Sie haben einen Vertrag und bekommen eine Rechnung, auch wenn mehrere Betriebe beteiligt waren. Taucht später ein Mangel auf, kümmern wir uns darum.",
  },
  {
    frage: "Müssen wir eine Software einführen?",
    antwort: "Nein. Sie können alles per E-Mail mit uns machen: Aufträge schicken, Angebote über einen Link freigeben, Rechnungen bekommen. Das Portal ist dabei, wenn Sie es nutzen möchten.",
  },
  {
    frage: "Was passiert bei einem akuten Schaden?",
    antwort:
      "Läuft Wasser aus, fällt der Strom aus oder ist eine Wohnung kalt, legen wir sofort los, ohne auf eine Freigabe zu warten. Welche Fälle das sind, legen Sie je Haus fest. So halten Sie den Schaden gering, wie es auch die Versicherung verlangt.",
  },
  {
    frage: "Was wird aus unserem Hausmeister?",
    antwort: "Er bleibt. Er sieht seine Aufgaben auf dem Handy und schaut sich Meldungen auf Wunsch zuerst an. Was er nicht lösen kann, übernimmt ein Fachbetrieb.",
  },
  {
    frage: "Wo ist teo tätig?",
    antwort: "In München und Umgebung.",
  },
] as const;

export function TeoStartseite() {
  return (
    <TeoRahmen>
      <TeoEffekte />
      <section className="ts-hero ts-hero--neu">
        <div className="ts-formen" aria-hidden="true">
          <span className="ts-formen__blau" />
          <span className="ts-formen__gold" />
          <span className="ts-formen__rot" />
        </div>
        <div className="teo-innen ts-hero__kopf">
          <p className="tn-kicker">Für Hausverwaltungen</p>
          <h1>
            <span className="ts-hero__zeile">Wir entlasten Sie</span>{" "}
            <span className="ts-hero__zeile ts-blau">bei der technischen Verwaltung.</span>
          </h1>
          <p className="ts-hero__satz">
            Als technischer Dienstleister übernehmen wir Schäden, Wartung und Sanierung Ihrer Häuser, von der Meldung bis zur Abnahme. Mit eigenen Handwerkern, geprüften Partnern und
            digitalen Abläufen, die für alle Beteiligten transparent sind.
          </p>
          <div className="teo-aktionen ts-zentriert tn-hero-aktionen">
            <Link href={TEO_LINK_ANFRAGE} className="teo-btn">
              Gespräch vereinbaren
            </Link>
            <a href="#leistungen" className="tn-textlink">
              Was wir übernehmen ↓
            </a>
          </div>
        </div>
        <div className="ts-breit">
          <div className="ts-buehne ts-buehne--hero">
            <div className="ts-hero-reihe">
              <TeoFoto name="hero-handwerker" alt="Illustration: Handwerker repariert das Waschbecken, die Mieterin schaut zu" className="ts-hero-reihe__gross" />
              <TeoFoto name="hero-verwaltung" alt="Illustration: Hausverwalter sieht am Laptop, dass der Auftrag erledigt ist" className="ts-hero-reihe__klein" />
              <TeoFoto name="hero-eigentuemer" alt="Illustration: Eigentümerin bekommt die Erledigt-Nachricht aufs Handy" className="ts-hero-reihe__klein" />
            </div>
            <TeoAblaufKarte />
          </div>
        </div>
      </section>

      <section className="ts-abschnitt" id="wer">
        <div className="teo-innen">
          <TeoKopfzeile
            kicker="Wer wir sind"
            titel="Handwerksbetrieb mit eigener Software"
            satz="Wir arbeiten selbst mit und haben jeden Schritt von der Meldung bis zur Rechnung digitalisiert. So geht nichts verloren, und Sie sehen jederzeit, wo ein Auftrag steht."
          />
          <ul className="tn-wer">
            {WER.map((w) => (
              <li key={w.titel}>
                <TeoIcon3D name={w.bild} size={64} />
                <h3>{w.titel}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
          <TeoMehr href={TEO_SEITEN.ueberUns}>Mehr über uns</TeoMehr>
        </div>
      </section>

      <section className="ts-abschnitt ts-abschnitt--warm" id="leistungen">
        <div className="teo-innen">
          <TeoKopfzeile kicker="Was wir übernehmen" titel="Das nehmen wir Ihnen ab" />
          <div className="tn-bereiche">
            {BEREICHE.map((b) => (
              <article key={b.titel} className="tn-bereich">
                <div className="tn-bereich__kopf">
                  <TeoIcon3D name={b.bild} size={56} />
                  <div>
                    <h3>{b.titel}</h3>
                    <p className="tn-bereich__bsp">{b.beispiele}</p>
                  </div>
                </div>
                <div className="tn-wechsel">
                  <div className="tn-wechsel__bisher">
                    <span>Bisher</span>
                    <p>{b.bisher}</p>
                  </div>
                  <div className="tn-wechsel__teo">
                    <span>Mit teo</span>
                    <p>{b.teo}</p>
                  </div>
                </div>
                <div className="tn-bereich__fuss">
                  <details>
                    <summary>Alle Leistungen</summary>
                    <TeoPills items={b.leistungen} />
                  </details>
                  <Link href={b.href} className="tn-bereich__mehr" aria-label={`Mehr zu ${b.titel}`}>
                    Mehr →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ts-abschnitt" id="praxisfall">
        <div className="teo-innen">
          <TeoKopfzeile kicker="So arbeiten Sie mit uns" titel="Einmal eingerichtet, läuft es" />
          <ol className="tn-start">
            {STARTSCHRITTE.map((s, i) => (
              <li key={s.titel}>
                <span className="tn-start__nr">{i + 1}</span>
                <h3>{s.titel}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="tn-zwischen">
            <h3>So läuft ein Fall bei uns: ein Wasserschaden</h3>
            <p>Sie müssen nichts anstoßen und sehen trotzdem jeden Schritt.</p>
          </div>
          <TeoFallSchritte schritte={FALL_WASSERSCHADEN} />
          <TeoMehr href={TEO_SEITEN.soArbeitenWir}>Mehr zur Zusammenarbeit und weitere Praxisfälle</TeoMehr>
        </div>
      </section>

      <section className="ts-abschnitt ts-abschnitt--warm" id="portal">
        <div className="teo-innen">
          <TeoKopfzeile
            kicker="Alles zum Haus an einer Stelle"
            titel="Jeder sieht, was ihn betrifft"
            satz="Ein Portal für alle Beteiligten. Sie können es nutzen oder ganz per E-Mail mit uns arbeiten."
          />
          <ul className="tn-rollen">
            {ROLLEN.map((r) => (
              <li key={r.titel}>
                <TeoFoto name={r.foto} alt={r.alt} className="tn-rollen__foto" />
                <div>
                  <h3>{r.titel}</h3>
                  <TeoPills items={r.pills} />
                </div>
              </li>
            ))}
          </ul>
          <TeoMehr href={TEO_SEITEN.portal}>Das Portal im Detail</TeoMehr>
        </div>
      </section>

      <section className="ts-abschnitt" id="nutzen">
        <div className="teo-innen">
          <TeoKopfzeile kicker="Was Sie davon haben" titel="Mehr Zeit für Ihre Eigentümer" />
          <ul className="tn-nutzen">
            {NUTZEN.map((n) => (
              <li key={n.titel}>
                <TeoIcon3D name={n.bild} size={52} />
                <h3>{n.titel}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ts-abschnitt ts-abschnitt--warm" id="faq">
        <div className="teo-innen">
          <div className="ts-faq">
            <h2 className="ts-zentriert-text">Häufige Fragen</h2>
            <div className="teo-faq ts-faq__liste">
              {TEO_FAQ.map((f, i) => (
                <details key={f.frage} open={i === 0}>
                  <summary>{f.frage}</summary>
                  <p>{f.antwort}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TeoRatgeberAbschnitt warm={false} />

      <TeoEnde titel="Was steht bei Ihnen gerade an?" blau="Sprechen wir darüber." />
    </TeoRahmen>
  );
}
