import Link from "next/link";
import type { ReactNode } from "react";

import { TeoScrollKopf } from "@/components/teo/TeoScrollKopf";

import { CookieSettingsLink } from "@/components/consent/CookieSettingsLink";
import { SITE_CONFIG } from "@/lib/config";
import { MARKE } from "@/lib/marke";
import { TEO_PROFILE } from "@/lib/schema";

/** Anzeigename eines Profil-Links im Fuß */
function profilName(url: string): string {
  if (url.includes("facebook.")) return "Facebook";
  if (url.includes("instagram.")) return "Instagram";
  if (url.includes("linkedin.")) return "LinkedIn";
  if (url.includes("google") || url.includes("g.page")) return "Google";
  return new URL(url).hostname.replace(/^www\./, "");
}

import "@/app/teo-landing.css";

/** Anfrage für Verwaltungen und Bestandshalter (Kontaktformular, ohne Preise). */
export const TEO_LINK_ANFRAGE = "/kontakt";

/** Wortmarke „teo.“ — aus dem quadratischen Logo zugeschnitten. */
export function TeoLogo({ hell = false }: { hell?: boolean }) {
  return (
    <span className="teo-logo" aria-label={MARKE.nameLang} role="img">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={hell ? "/brand/teo/logo-mark-white.png" : "/brand/teo/logo-mark-green.png"} alt="" />
    </span>
  );
}

function TeoKopf() {
  return (
    <header className="teo-kopf">
      <div className="teo-kopf__innen">
        <Link href="/" className="teo-kopf__marke" aria-label={`${MARKE.nameLang} — Startseite`}>
          <TeoLogo />
          <span className="teo-kopf__claim">Machen wir.</span>
        </Link>
        <nav className="teo-kopf__nav" aria-label="Hauptnavigation">
          <Link href="/#leistungen">Leistungen</Link>
          <Link href="/#was-teo-ist">Was wir sind</Link>
          <Link href="/#ablauf">So arbeiten wir</Link>
          <Link href="/#faq">Fragen</Link>
          <Link href="/ratgeber">Ratgeber</Link>
        </nav>
        <div className="teo-kopf__aktionen">
          <Link href="/portal/login" className="teo-kopf__login">
            Zum Portal
          </Link>
          <Link href={TEO_LINK_ANFRAGE} className="teo-btn teo-btn--klein">
            Kontakt aufnehmen
          </Link>
        </div>
      </div>
    </header>
  );
}

function TeoFuss() {
  const f = MARKE.firma;
  return (
    <footer className="teo-fuss">
      <div className="teo-fuss__innen">
        <div className="teo-fuss__marke">
          <TeoLogo hell />
          <p className="teo-fuss__claim">Machen wir.</p>
          <p className="teo-fuss__satz">Handwerksbetrieb und Generalunternehmer für Hausverwaltungen in München.</p>
          <p className="teo-fuss__adresse">
            {f.firmenname} · {f.strasse} {f.hausnummer} · {f.plz} {f.ort}
            <br />
            <a href={SITE_CONFIG.phoneHref}>{f.telefon}</a> · <a href={`mailto:${f.email}`}>{f.email}</a>
          </p>
          {TEO_PROFILE.length ? (
            <p className="teo-fuss__adresse">
              {TEO_PROFILE.map((url, i) => (
                <span key={url}>
                  {i > 0 ? " · " : null}
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {profilName(url)}
                  </a>
                </span>
              ))}
            </p>
          ) : null}
        </div>
        <nav className="teo-fuss__links teo-fuss__links--seite" aria-label="Fußzeile">
          <Link href="/#leistungen">Leistungen</Link>
          <Link href="/#was-teo-ist">Was wir sind</Link>
          <Link href="/#ablauf">So arbeiten wir</Link>
          <Link href="/#faq">Fragen</Link>
          <Link href="/ratgeber">Ratgeber</Link>
          <Link href={TEO_LINK_ANFRAGE}>Kontakt aufnehmen</Link>
          <Link href="/portal/login">{MARKE.portalName} anmelden</Link>
        </nav>
        <nav className="teo-fuss__links teo-fuss__links--recht" aria-label="Rechtliches">
          <Link href={MARKE.recht.impressum}>Impressum</Link>
          <Link href={MARKE.recht.datenschutz}>Datenschutz</Link>
          <Link href={MARKE.recht.agb}>AGB</Link>
          <CookieSettingsLink />
        </nav>
      </div>
      <p className="teo-fuss__copy">© {new Date().getFullYear()} {f.firmenname}</p>
    </footer>
  );
}

/** Kopf + Fuß der TEO-Website (Startseite, Rechtstexte). */
export function TeoRahmen({ children }: { children: ReactNode }) {
  return (
    <div className="teo-site">
      <TeoScrollKopf />
      <TeoKopf />
      <main>{children}</main>
      <TeoFuss />
    </div>
  );
}
