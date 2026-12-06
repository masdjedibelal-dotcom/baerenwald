"use client";

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";

import { CookieConsentPanel } from "@/components/consent/CookieConsentPanel";
import { MarketingTags } from "@/components/consent/MarketingTags";
import {
  readCookieConsent,
  writeCookieConsent,
} from "@/lib/consent/cookie-consent";
import {
  initPostHogClient,
  optOutPostHogClient,
} from "@/lib/consent/posthog-client";
import { hasMarketingTags } from "@/lib/marketing-tags/config";
import {
  meldeDatenschutzUrl,
  meldeImpressumUrl,
} from "@/lib/org/melde-legal-urls";

type LegalLinks = { datenschutz: string; impressum: string };

type CookieConsentContextValue = {
  openSettings: () => void;
  statisticsEnabled: boolean;
  /** Org-Rechtstexte für Whitelabel-Melde (Cookie-Banner). */
  setLegalLinks: (links: LegalLinks | null) => void;
};

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null
);

const DEFAULT_LEGAL: LegalLinks = {
  datenschutz: "/datenschutz#cookies-tracking",
  impressum: "/impressum",
};

/** /melden/{org}/… → Org-Rechtstexte; status/fehler/… ausgenommen. */
function legalFromMeldePath(pathname: string | null): LegalLinks | null {
  if (!pathname?.startsWith("/melden/")) return null;
  const seg = pathname.split("/").filter(Boolean);
  // melden / {slug} / …
  const slug = seg[1];
  if (!slug) return null;
  const reserved = new Set([
    "status",
    "fehler",
    "bestaetigung",
    "ergaenzen",
    "datenschutz",
    "impressum",
  ]);
  if (reserved.has(slug)) return null;
  return {
    datenschutz: meldeDatenschutzUrl(slug),
    impressum: meldeImpressumUrl(slug),
  };
}

export function useCookieConsent(): CookieConsentContextValue {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return ctx;
}

export function CookieConsentProvider({
  children,
  onStatisticsChange,
}: {
  children: React.ReactNode;
  onStatisticsChange: (enabled: boolean) => void;
}) {
  const pathname = usePathname();
  const [hydrated, setHydrated] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [statisticsDraft, setStatisticsDraft] = useState(false);
  const [statisticsEnabled, setStatisticsEnabled] = useState(false);
  const [marketingDraft, setMarketingDraft] = useState(false);
  const [marketingEnabled, setMarketingEnabled] = useState(false);
  const mitMarketing = hasMarketingTags();
  const [overrideLegal, setOverrideLegal] = useState<LegalLinks | null>(null);

  const pathLegal = useMemo(() => legalFromMeldePath(pathname), [pathname]);
  const legal = overrideLegal ?? pathLegal ?? DEFAULT_LEGAL;

  useEffect(() => {
    const stored = readCookieConsent();
    if (stored) {
      setStatisticsEnabled(stored.statistics);
      setStatisticsDraft(stored.statistics);
      setMarketingEnabled(stored.marketing === true);
      setMarketingDraft(stored.marketing === true);
      if (stored.statistics) initPostHogClient();
      onStatisticsChange(stored.statistics);
    } else {
      setShowBanner(true);
    }
    setHydrated(true);
  }, [onStatisticsChange]);

  const applyStatistics = useCallback(
    (enabled: boolean, marketing: boolean) => {
      const vorher = readCookieConsent()?.marketing === true;
      writeCookieConsent(enabled, mitMarketing && marketing);
      if (enabled) {
        initPostHogClient();
      } else {
        optOutPostHogClient();
      }
      setStatisticsEnabled(enabled);
      setStatisticsDraft(enabled);
      setMarketingEnabled(mitMarketing && marketing);
      setMarketingDraft(mitMarketing && marketing);
      onStatisticsChange(enabled);
      // Geladene Werbe-Skripte lassen sich nicht entladen → nach Widerruf neu laden
      if (vorher && !marketing) window.location.reload();
    },
    [onStatisticsChange, mitMarketing]
  );

  const acceptStatistics = useCallback(() => {
    applyStatistics(true, true);
    setShowBanner(false);
    setShowSettings(false);
  }, [applyStatistics]);

  const acceptNecessaryOnly = useCallback(() => {
    applyStatistics(false, false);
    setShowBanner(false);
    setShowSettings(false);
  }, [applyStatistics]);

  const saveSettings = useCallback(() => {
    applyStatistics(statisticsDraft, marketingDraft);
    setShowSettings(false);
  }, [applyStatistics, statisticsDraft, marketingDraft]);

  const openSettings = useCallback(() => {
    const stored = readCookieConsent();
    setStatisticsDraft(stored?.statistics ?? false);
    setMarketingDraft(stored?.marketing === true);
    setShowSettings(true);
  }, []);

  const setLegalLinks = useCallback((links: LegalLinks | null) => {
    setOverrideLegal(links);
  }, []);

  const value = useMemo(
    () => ({ openSettings, statisticsEnabled, setLegalLinks }),
    [openSettings, statisticsEnabled, setLegalLinks]
  );

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
      {mitMarketing ? (
        <Suspense fallback={null}>
          <MarketingTags aktiv={marketingEnabled} />
        </Suspense>
      ) : null}
      {hydrated && showBanner ? (
        <CookieConsentPanel
          mode="banner"
          mitMarketing={mitMarketing}
          datenschutzHref={legal.datenschutz}
          impressumHref={legal.impressum}
          onAcceptStatistics={acceptStatistics}
          onNecessaryOnly={acceptNecessaryOnly}
        />
      ) : null}
      {hydrated && showSettings ? (
        <>
          <button
            type="button"
            className="cookie-consent-backdrop"
            aria-label="Cookie-Einstellungen schließen"
            onClick={() => setShowSettings(false)}
          />
          <CookieConsentPanel
            mode="settings"
            datenschutzHref={legal.datenschutz}
            impressumHref={legal.impressum}
            statisticsDraft={statisticsDraft}
            onStatisticsDraftChange={setStatisticsDraft}
            mitMarketing={mitMarketing}
            marketingDraft={marketingDraft}
            onMarketingDraftChange={setMarketingDraft}
            onSave={saveSettings}
            onNecessaryOnly={acceptNecessaryOnly}
            onAcceptStatistics={acceptStatistics}
            onClose={() => setShowSettings(false)}
          />
        </>
      ) : null}
    </CookieConsentContext.Provider>
  );
}
