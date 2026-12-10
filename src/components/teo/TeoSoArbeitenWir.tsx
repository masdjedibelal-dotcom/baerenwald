import { TeoAppAblauf } from "@/components/teo/TeoAppAblauf";
import {
  FALL_SANIERUNG,
  FALL_WARTUNG,
  FALL_WASSERSCHADEN,
  TeoEnde,
  TeoFallSchritte,
  TeoKopfzeile,
  TeoSoFangenWirAn,
  TeoUnterKopf,
} from "@/components/teo/TeoAbschnitte";
import { TeoFallTabs } from "@/components/teo/TeoFallTabs";
import { TeoIcon3D } from "@/components/teo/TeoIcon3D";
import { TeoRahmen } from "@/components/teo/TeoRahmen";

import "@/app/teo-start.css";

const REGELN = [
  {
    titel: "Freigabegrenze",
    text: "Bis zu diesem Betrag beauftragen wir direkt. Darüber bekommen Sie ein Angebot und geben es per Klick frei.",
    beispiel: "Beispiel: bis 800 € direkt",
  },
  {
    titel: "Akutfälle",
    text: "Diese Schäden beheben wir sofort, ohne auf eine Freigabe zu warten. So bleibt der Schaden klein, wie es auch die Versicherung verlangt.",
    beispiel: "Beispiel: Wasser, Strom, Heizung",
  },
  {
    titel: "Wer informiert wird",
    text: "Sie entscheiden, wer welche Nachricht bekommt: Verwaltung, Beirat, Eigentümer, Mieter oder Hausmeister.",
    beispiel: "Beispiel: Beirat bei Kosten über 2.000 €",
  },
] as const;

/** servus-teo.de/so-arbeiten-wir */
export function TeoSoArbeitenWir() {
  return (
    <TeoRahmen>
      <TeoUnterKopf
        name="So arbeiten wir"
        titel="Einmal eingerichtet,"
        blau="läuft es."
        satz="Sie legen einmal fest, was wir übernehmen und wo Sie mitentscheiden. Danach kommen Fälle direkt bei uns an, und Sie sehen jeden Schritt."
      />

      <TeoAppAblauf />

      <section className="ts-abschnitt ts-abschnitt--warm" id="regeln">
        <div className="teo-innen">
          <TeoKopfzeile
            kicker="Ihre Regeln"
            titel="Sie behalten die Entscheidung"
            satz="Drei Einstellungen je Haus bestimmen, wann wir selbst loslegen und wann Sie gefragt werden."
          />
          <ul className="tn-regeln">
            {REGELN.map((r) => (
              <li key={r.titel}>
                <h3>{r.titel}</h3>
                <p>{r.text}</p>
                <span className="tn-regeln__bsp">{r.beispiel}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ts-abschnitt" id="praxisfaelle">
        <div className="teo-innen">
          <TeoKopfzeile kicker="Praxisfälle" titel="So läuft ein Fall bei uns" />
          <TeoFallTabs
            faelle={[
              { id: "wasserschaden", name: "Wasserschaden", inhalt: <TeoFallSchritte schritte={FALL_WASSERSCHADEN} /> },
              { id: "wartung", name: "Wartung", inhalt: <TeoFallSchritte schritte={FALL_WARTUNG} /> },
              { id: "sanierung", name: "Sanierung mit Vergleichsangeboten", inhalt: <TeoFallSchritte schritte={FALL_SANIERUNG} /> },
            ]}
          />
          <div className="tn-hinweis">
            <TeoIcon3D name="schild" size={64} />
            <div>
              <h3>Was sich für Sie nicht ändert</h3>
              <p>
                Ihre Handwerker und Ihre Systeme bleiben. Ihr Hausmeister auch: Er sieht seine Aufgaben auf dem Handy und schaut sich Meldungen auf Wunsch zuerst an. Sie geben uns
                nur, was Sie abgeben möchten.
              </p>
            </div>
          </div>
        </div>
      </section>

      <TeoSoFangenWirAn />

      <TeoEnde titel="Fangen wir mit einem Haus an?" blau="Ein Gespräch genügt." />
    </TeoRahmen>
  );
}
