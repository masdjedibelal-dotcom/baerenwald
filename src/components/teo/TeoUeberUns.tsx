import { TeoEnde, TeoKopfzeile, TeoKurzGesagt, TeoUnterKopf, TeoWasTeoIst } from "@/components/teo/TeoAbschnitte";
import { TeoIcon3D, type TeoIconName } from "@/components/teo/TeoIcon3D";
import { TeoRahmen } from "@/components/teo/TeoRahmen";

import "@/app/teo-start.css";

const ZAHLEN = [
  { wert: "rund 70", text: "geprüfte Partnerbetriebe in München" },
  { wert: "1", text: "Vertrag und eine Rechnung, auch bei mehreren Gewerken" },
  { wert: "0 €", text: "Aufschlag auf die Handwerkerleistung" },
] as const;

const WEG = [
  {
    bild: "werkzeugkasten",
    titel: "Aus dem Handwerk",
    text: "Wir kommen aus einem Handwerksbetrieb in München. Wir wissen, wie eine Baustelle läuft, was ein Handwerker vor Ort braucht und wo Aufträge zwischen Telefon, Mail und Zettel verloren gehen.",
  },
  {
    bild: "regler",
    titel: "Gebaut für Hausverwaltungen",
    text: "Daraus ist teo entstanden: der technische Dienstleister für Hausverwaltungen. Wir übernehmen Schäden, Wartung und Sanierung und haben den ganzen Ablauf dafür selbst digitalisiert.",
  },
  {
    bild: "netzwerk",
    titel: "Unser Ziel",
    text: "Ein Ablauf, der für alle Beteiligten einfach ist: Verwaltung, Eigentümer, Mieter und Handwerker sehen denselben Stand. Weniger Telefonate, weniger Nachfragen, mehr Zeit für das Wesentliche.",
  },
] as const satisfies readonly { bild: TeoIconName; titel: string; text: string }[];

/** servus-teo.de/ueber-uns */
export function TeoUeberUns() {
  return (
    <TeoRahmen>
      <TeoUnterKopf
        name="Über uns"
        titel="Handwerk und Software"
        blau="aus einer Hand."
        satz="Wir sind ein technischer Dienstleister aus München. Wir arbeiten selbst mit, holen bei Bedarf geprüfte Fachbetriebe dazu und haben den ganzen Ablauf selbst digitalisiert."
      >
        <ul className="tn-zahlen">
          {ZAHLEN.map((z) => (
            <li key={z.text}>
              <b>{z.wert}</b>
              <span>{z.text}</span>
            </li>
          ))}
        </ul>
      </TeoUnterKopf>

      <section className="ts-abschnitt ts-abschnitt--warm" id="geschichte">
        <div className="teo-innen">
          <TeoKopfzeile kicker="Woher wir kommen" titel="Vom Handwerksbetrieb zum technischen Dienstleister" />
          <ul className="tn-nutzen">
            {WEG.map((w) => (
              <li key={w.titel}>
                <TeoIcon3D name={w.bild} size={52} />
                <h3>{w.titel}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <TeoWasTeoIst />

      <TeoKurzGesagt />

      <TeoEnde titel="Lernen wir uns kennen." blau="Bei Ihnen oder am Telefon." />
    </TeoRahmen>
  );
}
