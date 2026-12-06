"use client";

import Link from "next/link";

import "./cookie-consent.css";
import { marketingTagNamen } from "@/lib/marketing-tags/config";
import { cn } from "@/lib/utils";

export function CookieConsentPanel({
  mode,
  statisticsDraft = false,
  onStatisticsDraftChange,
  mitMarketing = false,
  marketingDraft = false,
  onMarketingDraftChange,
  onAcceptStatistics,
  onNecessaryOnly,
  onSave,
  onClose,
  datenschutzHref = "/datenschutz#cookies-tracking",
  impressumHref = "/impressum",
}: {
  mode: "banner" | "settings";
  statisticsDraft?: boolean;
  onStatisticsDraftChange?: (value: boolean) => void;
  /** Werbe-Tags konfiguriert (nur Servus TEO) → Kategorie „Marketing“ anzeigen */
  mitMarketing?: boolean;
  marketingDraft?: boolean;
  onMarketingDraftChange?: (value: boolean) => void;
  onAcceptStatistics: () => void;
  onNecessaryOnly: () => void;
  onSave?: () => void;
  onClose?: () => void;
  datenschutzHref?: string;
  impressumHref?: string;
}) {
  const isSettings = mode === "settings";

  return (
    <div
      className={cn(
        "cookie-consent-banner",
        isSettings && "cookie-consent-banner--settings"
      )}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
      aria-modal={isSettings}
    >
      <div className="cookie-consent-inner">
        <div className="cookie-consent-copy">
          <p id="cookie-consent-title" className="cookie-consent-title">
            {isSettings ? "Cookie-Einstellungen" : "Cookies & Datenschutz"}
          </p>
          <p id="cookie-consent-desc" className="cookie-consent-text">
            {isSettings ? (
              <>
                Passen Sie Ihre Auswahl an. Technisch notwendige Speicher sind für Login und
                den Rechner-Betrieb erforderlich und können nicht abgewählt werden.
              </>
            ) : mitMarketing ? (
              <>
                Wir verwenden <strong>technisch notwendige</strong> Speicher. Mit Ihrer
                Einwilligung nutzen wir zusätzlich <strong>Statistik</strong> (PostHog, EU)
                und <strong>Marketing</strong> ({marketingTagNamen().join(", ")}), um die Website zu
                verbessern und Ihnen unsere Werbung passend zu zeigen. „Ablehnen“ lädt nichts
                davon.
              </>
            ) : (
              <>
                Wir verwenden <strong>technisch notwendige</strong> Speicher (z. B. für
                Login im Kunden- und Partner-Portal). Mit Ihrer Einwilligung nutzen wir
                zusätzlich <strong>Statistik</strong> (PostHog, EU), um unsere Website zu
                verbessern.
              </>
            )}
          </p>

          {isSettings ? (
            <div className="cookie-consent-toggles">
              <label className="cookie-consent-toggle cookie-consent-toggle--disabled">
                <input type="checkbox" checked disabled readOnly />
                <span>
                  <strong>Notwendig</strong>
                  <span className="cookie-consent-toggle-hint">
                    Session &amp; Portal-Login
                  </span>
                </span>
              </label>
              <label className="cookie-consent-toggle">
                <input
                  type="checkbox"
                  checked={statisticsDraft}
                  onChange={(e) => onStatisticsDraftChange?.(e.target.checked)}
                />
                <span>
                  <strong>Statistik</strong>
                  <span className="cookie-consent-toggle-hint">
                    PostHog (EU) — anonyme Nutzungsanalyse
                  </span>
                </span>
              </label>
              {mitMarketing ? (
                <label className="cookie-consent-toggle">
                  <input
                    type="checkbox"
                    checked={marketingDraft}
                    onChange={(e) => onMarketingDraftChange?.(e.target.checked)}
                  />
                  <span>
                    <strong>Marketing</strong>
                    <span className="cookie-consent-toggle-hint">
                      {marketingTagNamen().join(", ")} — Werbung auf diesen Plattformen
                    </span>
                  </span>
                </label>
              ) : null}
            </div>
          ) : null}

          <nav className="cookie-consent-links" aria-label="Rechtliches">
            <Link href={datenschutzHref}>Datenschutz</Link>
            <span aria-hidden>·</span>
            <Link href={impressumHref}>Impressum</Link>
          </nav>
        </div>

        <div className="cookie-consent-actions">
          {isSettings ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="cookie-consent-btn cookie-consent-btn--ghost"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={onNecessaryOnly}
                className="cookie-consent-btn cookie-consent-btn--outline"
              >
                Nur notwendige
              </button>
              <button
                type="button"
                onClick={onSave}
                className="cookie-consent-btn cookie-consent-btn--primary"
              >
                Speichern
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onNecessaryOnly}
                className="cookie-consent-btn cookie-consent-btn--equal"
              >
                Ablehnen
              </button>
              <button
                type="button"
                onClick={onAcceptStatistics}
                className="cookie-consent-btn cookie-consent-btn--primary"
              >
                Akzeptieren
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
