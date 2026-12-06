import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";

import { TeoEffekte } from "@/components/teo/TeoEffekte";
import { TeoFoto } from "@/components/teo/TeoFoto";
import { TeoIcon3D } from "@/components/teo/TeoIcon3D";
import { TEO_LINK_ANFRAGE, TeoRahmen } from "@/components/teo/TeoRahmen";
import { HEUTE, MIT_TEO, START, TEO_FAQ } from "@/components/teo/TeoStartseite";
import { TEO_USPS } from "@/components/teo/teo-usps";
import { SITE_CONFIG } from "@/lib/config";
import { istTeo, MARKE } from "@/lib/marke";

import "@/app/teo-start.css";

export const metadata: Metadata = {
  title: "Für Hausverwaltungen: kostenlos kennenlernen",
  description:
    "Gespräch und Objektbegehung, kostenlos und unverbindlich. Servus TEO übernimmt Reparaturen und Instandhaltung in Ihren Häusern in und um München.",
  // Kampagnenseite (Brief, Anzeigen): nicht in der Suche, Inhalte stehen auf der Startseite
  robots: { index: false, follow: true },
};

/** Objektbegehung vorausgewählt im Kontaktformular */
const ANFRAGE_BEGEHUNG = `${TEO_LINK_ANFRAGE}?l=objekt-check`;

/** Servus TEO: Zielseite der Brief-Aktion (QR-Code) und von Anzeigen. */
export default function VerwaltungPage() {
  if (!istTeo) notFound();
  return (
    <TeoRahmen>
      <TeoEffekte />
      <section className="ts-hero">
        <div className="ts-formen" aria-hidden="true">
          <span className="ts-formen__blau" />
          <span className="ts-formen__gold" />
          <span className="ts-formen__rot" />
        </div>
        <div className="teo-innen ts-hero__kopf">
          <h1>
            <span className="ts-hero__zeile">Lernen Sie uns kennen.</span>{" "}
            <span className="ts-hero__zeile ts-hero__zeile--lang ts-blau">Kostenlos und unverbindlich.</span>
          </h1>
          <p className="ts-hero__satz">
            Wir sind ein Handwerksservice aus München und arbeiten für Hausverwaltungen. Sie geben einen Schaden einmal an uns weiter, um alles
            Weitere kümmern wir uns, vom Termin mit dem Mieter bis zur Abnahme.
          </p>
          <div className="teo-aktionen ts-zentriert">
            <Link href={ANFRAGE_BEGEHUNG} className="teo-btn">
              Termin anfragen
            </Link>
            <a href={SITE_CONFIG.phoneHref} className="teo-btn teo-btn--rand">
              {MARKE.firma.telefon}
            </a>
          </div>
        </div>
        <ul className="teo-innen ts-usp-leiste">
          {TEO_USPS.map((u) => (
            <li key={u.text}>
              <span className="ts-usp-leiste__icon ts-usp-leiste__icon--bild">
                <TeoIcon3D name={u.bild} size={40} />
              </span>
              {u.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="ts-abschnitt ts-abschnitt--eng" id="angebot">
        <div className="teo-innen">
          <div className="ts-praxis">
            <span className="ts-praxis__kick">Zum Kennenlernen</span>
            <h3>Ein Gespräch und eine Objektbegehung</h3>
            <p>
              <b>Das Gespräch</b> führen wir bei Ihnen im Büro oder am Telefon. <b>Bei der Objektbegehung</b> gehen wir mit Ihnen durch ein Haus
              Ihrer Wahl und sagen Ihnen, was repariert oder verbessert werden sollte. Beides ist kostenlos, das Angebot gilt bis zum 31. März
              2027.
            </p>
            <Link href={ANFRAGE_BEGEHUNG} className="teo-btn">
              Termin anfragen
            </Link>
          </div>
        </div>
      </section>

      <section className="ts-abschnitt" id="problem">
        <div className="teo-innen">
          <h2 className="ts-zentriert-text ts-zweizeilig">
            <span>Weniger Zeit für Handwerker.</span> <span className="ts-blau">Mehr Zeit für die Verwaltung.</span>
          </h2>
          <div className="ts-vorher">
            <div className="ts-vorher__karte">
              <h3>Ohne teo</h3>
              <ul>
                {HEUTE.map((t) => (
                  <li key={t}>
                    <span className="ts-vorher__zeichen ts-vorher__zeichen--nein" aria-hidden="true">
                      <X size={14} strokeWidth={2.5} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ts-vorher__karte ts-vorher__karte--teo">
              <h3>Mit teo</h3>
              <ul>
                {MIT_TEO.map((t) => (
                  <li key={t}>
                    <span className="ts-vorher__zeichen" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="ts-abschnitt ts-abschnitt--eng ts-abschnitt--warm" id="start">
        <div className="teo-innen">
          <h2 className="ts-zentriert-text ts-zweizeilig">
            <span>So starten wir.</span> <span className="ts-blau">In drei Schritten.</span>
          </h2>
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
            Für Sie ändert sich nichts, was Sie nicht wollen. Ihre Handwerker und Systeme bleiben. Sie können mit einem Auftrag oder einem Objekt
            anfangen.
          </p>
        </div>
      </section>

      <section className="ts-abschnitt" id="faq">
        <div className="teo-innen">
          <div className="ts-faq">
            <h2 className="ts-zentriert-text">Häufige Fragen.</h2>
            <div className="teo-faq ts-faq__liste">
              {TEO_FAQ.slice(0, 5).map((f, i) => (
                <details key={f.frage} open={i === 0}>
                  <summary>{f.frage}</summary>
                  <p>{f.antwort}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ts-ende" id="kontakt">
        <div className="ts-formen ts-formen--dunkel" aria-hidden="true">
          <span className="ts-formen__blau" />
          <span className="ts-formen__gold" />
          <span className="ts-formen__rot" />
        </div>
        <div className="teo-innen ts-ende__innen">
          <div className="ts-ende__text">
            <h2 className="ts-zweizeilig">
              <span>Ein Haus, ein Termin.</span> <span className="ts-ende__blau">Wir kommen vorbei.</span>
            </h2>
            <div className="ts-ende__aktionen">
              <Link href={ANFRAGE_BEGEHUNG} className="teo-btn teo-btn--hell">
                Termin anfragen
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
        <Link href={ANFRAGE_BEGEHUNG} className="teo-btn">
          Termin anfragen
        </Link>
      </div>
    </TeoRahmen>
  );
}
