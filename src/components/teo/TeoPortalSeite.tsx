import { TeoBeteiligte, TeoEnde, TeoHausFunktionen, TeoUnterKopf } from "@/components/teo/TeoAbschnitte";
import { TeoIcon3D } from "@/components/teo/TeoIcon3D";
import { TeoRahmen } from "@/components/teo/TeoRahmen";

import "@/app/teo-start.css";

/** servus-teo.de/das-portal */
export function TeoPortalSeite() {
  return (
    <TeoRahmen>
      <TeoUnterKopf
        name="Portal"
        titel="Alles zu Ihren Häusern"
        blau="an einer Stelle."
        satz="Jeder Auftrag, jede Prüfung und jede Rechnung digital dokumentiert. Für Sie, Ihre Eigentümer, Mieter und Handwerker."
      />

      <TeoBeteiligte />

      <TeoHausFunktionen />

      <section className="ts-abschnitt ts-abschnitt--warm" id="per-mail">
        <div className="teo-innen">
          <div className="tn-hinweis">
            <TeoIcon3D name="handy" size={64} />
            <div>
              <h3>Lieber per E-Mail?</h3>
              <p>
                Das Portal ist kein Muss. Sie können Aufträge per Mail schicken, Angebote über einen Link freigeben und Rechnungen per Mail bekommen. Was Sie davon nutzen, stellen
                wir je Verwaltung ein.
              </p>
            </div>
          </div>
        </div>
      </section>

      <TeoEnde titel="Sehen Sie sich das Portal an." blau="In 20 Minuten, an Ihren Häusern." />
    </TeoRahmen>
  );
}
