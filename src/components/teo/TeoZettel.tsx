"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, X } from "lucide-react";

import { submitTeoZettelAction } from "@/app/actions/submit-teo-zettel";
import { DatenschutzCheckbox } from "@/components/funnel/DatenschutzCheckbox";
import { TeoLogo } from "@/components/teo/TeoRahmen";
import { ladeAnfrageFotosHoch, neueFotoSitzung } from "@/lib/funnel/fotos-hochladen";

import "@/app/baerenwald-landing.css";
import "@/app/teo-landing.css";
import "@/app/teo-anfrage.css";

const SPEICHER = "teo-zettel-absender";
const MAX_FOTOS = 5;

type Foto = { datei: File; vorschau: string };

/**
 * Servus TEO: Meldezettel abfotografieren und senden (QR-Code auf dem Haftblock).
 * Verwaltung und Rückrufnummer werden auf dem Gerät gemerkt und beim nächsten Mal vorausgefüllt.
 */
export function TeoZettel() {
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [verwaltung, setVerwaltung] = useState("");
  const [kontakt, setKontakt] = useState("");
  const [datenschutz, setDatenschutz] = useState(false);
  const [dsFehler, setDsFehler] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const kamera = useRef<HTMLInputElement>(null);
  const datei = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(window.localStorage.getItem(SPEICHER) ?? "null") as { verwaltung?: string; kontakt?: string } | null;
      if (s?.verwaltung) setVerwaltung(s.verwaltung);
      if (s?.kontakt) setKontakt(s.kontakt);
      if (s?.verwaltung) setDatenschutz(true);
    } catch {
      // ohne gespeicherte Angaben weiter
    }
  }, []);

  function hinzufuegen(liste: FileList | null) {
    if (!liste?.length) return;
    const neu = Array.from(liste)
      .filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name))
      .map((f) => ({ datei: f, vorschau: URL.createObjectURL(f) }));
    if (neu.length < liste.length) setFehler("Bitte nur Fotos oder Bilder auswählen.");
    else setFehler(null);
    setFotos((alt) => [...alt, ...neu].slice(0, MAX_FOTOS));
  }

  function entfernen(i: number) {
    setFotos((alt) => {
      URL.revokeObjectURL(alt[i].vorschau);
      return alt.filter((_, j) => j !== i);
    });
  }

  async function senden() {
    setFehler(null);
    if (fotos.length === 0) return setFehler("Bitte fotografieren Sie zuerst den Meldezettel.");
    if (verwaltung.trim().length < 2) return setFehler("Bitte geben Sie Ihre Hausverwaltung an.");
    const k = kontakt.trim();
    const istMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k);
    if (!istMail && k.replace(/\D/g, "").length < 6) {
      return setFehler("Bitte geben Sie eine Telefonnummer oder E-Mail-Adresse für Rückfragen an.");
    }
    if (!datenschutz) return setDsFehler(true);
    setStatus("loading");
    try {
      const sitzung = neueFotoSitzung();
      const { urls } = await ladeAnfrageFotosHoch(fotos.map((f) => f.datei), sitzung, MAX_FOTOS);
      const res = await submitTeoZettelAction({ verwaltung, kontakt: k, sitzung, fotos: urls, datenschutz });
      if (!res.ok) {
        setStatus("idle");
        setFehler(res.error);
        return;
      }
      try {
        window.localStorage.setItem(SPEICHER, JSON.stringify({ verwaltung: verwaltung.trim(), kontakt: k }));
      } catch {
        // Merken ist nur Komfort
      }
      fotos.forEach((f) => URL.revokeObjectURL(f.vorschau));
      setFotos([]);
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    } catch (e) {
      setStatus("idle");
      setFehler(e instanceof Error ? e.message : "Bitte versuchen Sie es erneut.");
    }
  }

  return (
    <div className="teo-site ta">
      <div className="ta-grund" aria-hidden="true" />

      <header className="ta-kopf">
        <Link href="/" className="ta-kopf__marke" aria-label="Zur Startseite">
          <TeoLogo />
        </Link>
        <Link href="/" className="ta-rund" aria-label="Schließen">
          <X size={18} />
        </Link>
      </header>

      <main className="ta-main">
        {status === "done" ? (
          <div className="ta-karte ta-danke">
            <span className="ta-danke__icon">
              <svg viewBox="0 0 52 52" width="40" height="40" aria-hidden="true">
                <circle className="ta-danke__kreis" cx="26" cy="26" r="23" pathLength={1} />
                <path className="ta-danke__haken" d="M15 27l7.5 7.5L37 19" pathLength={1} />
              </svg>
            </span>
            <h1>Danke, der Zettel ist bei uns.</h1>
            <p>Wir kümmern uns und melden uns bei Rückfragen. Akute Fälle gerne zusätzlich anrufen: 089 80929405.</p>
            <button type="button" className="teo-btn" onClick={() => setStatus("idle")}>
              Weiteren Zettel senden
            </button>
          </div>
        ) : (
          <form
            className="ta-karte"
            onSubmit={(e) => {
              e.preventDefault();
              void senden();
            }}
          >
            <div className="ta-zettel__kopf">
              <h1>Vorgang melden</h1>
              <p>Meldezettel fotografieren und senden. Wir kümmern uns um den Rest.</p>
            </div>

            <input
              ref={kamera}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => {
                hinzufuegen(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={datei}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                hinzufuegen(e.target.files);
                e.target.value = "";
              }}
            />

            {fotos.length > 0 ? (
              <ul className="ta-zettel__fotos" aria-label="Ausgewählte Fotos">
                {fotos.map((f, i) => (
                  <li key={f.vorschau}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.vorschau} alt={`Foto ${i + 1}`} />
                    <button type="button" className="ta-zettel__weg" aria-label={`Foto ${i + 1} entfernen`} onClick={() => entfernen(i)}>
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {fotos.length < MAX_FOTOS ? (
              <div className="ta-kacheln">
                <button type="button" className="ta-kachel" onClick={() => kamera.current?.click()}>
                  <span className="ta-kachel__icon">
                    <Camera size={22} />
                  </span>
                  <span className="ta-kachel__text">
                    <b>{fotos.length ? "Noch ein Foto" : "Foto aufnehmen"}</b>
                    <small>Kamera öffnen</small>
                  </span>
                </button>
                <button type="button" className="ta-kachel" onClick={() => datei.current?.click()}>
                  <span className="ta-kachel__icon">
                    <ImagePlus size={22} />
                  </span>
                  <span className="ta-kachel__text">
                    <b>Bild auswählen</b>
                    <small>Foto oder Scan</small>
                  </span>
                </button>
              </div>
            ) : null}

            <label className="ta-feld">
              <span className="ta-feld__label">Ihre Hausverwaltung *</span>
              <input className="ta-input" autoComplete="organization" value={verwaltung} onChange={(e) => setVerwaltung(e.target.value)} />
            </label>
            <label className="ta-feld">
              <span className="ta-feld__label">Telefon oder E-Mail für Rückfragen *</span>
              <input className="ta-input" autoComplete="tel" value={kontakt} onChange={(e) => setKontakt(e.target.value)} />
            </label>

            <DatenschutzCheckbox
              checked={datenschutz}
              onChange={(v) => {
                setDatenschutz(v);
                if (v) setDsFehler(false);
              }}
              showError={dsFehler}
            />
            {fehler ? (
              <p className="ta-fehler" role="alert" key={fehler}>
                {fehler}
              </p>
            ) : null}
            <div className="ta-kontakt__aktion">
              <button type="submit" className="teo-btn ta-weiter" disabled={status === "loading"}>
                {status === "loading" ? (
                  <>
                    <span className="ta-lade" aria-hidden="true" />
                    Wird gesendet…
                  </>
                ) : (
                  "Senden"
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
