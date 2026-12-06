import { hasMarketingConsent } from "@/lib/consent/cookie-consent";
import { MARKETING_TAGS } from "@/lib/marketing-tags/config";

/* Werbe-Tags erst nach Einwilligung „Marketing“ laden. Kein Laden = keine Cookies. */

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    _linkedin_partner_id?: string;
    _linkedin_data_partner_ids?: string[];
    lintrk?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

let geladen = false;

function script(src: string): void {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function ladeMeta(id: string): void {
  if (window.fbq) return;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  window.fbq = fbq;
  window._fbq = fbq;
  script("https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", id);
}

function ladeGoogle(ids: string[]): void {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag erwartet das arguments-Objekt, kein Array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
  window.gtag("js", new Date());
  // Seitenaufrufe senden wir selbst (Next-Navigation ohne Neuladen)
  for (const id of ids) window.gtag("config", id, { send_page_view: false });
  script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ids[0])}`);
}

function ladeLinkedIn(id: string): void {
  if (window.lintrk) return;
  window._linkedin_partner_id = id;
  window._linkedin_data_partner_ids = [id];
  const q: unknown[] = [];
  const lintrk = ((...args: unknown[]) => {
    q.push(args);
  }) as NonNullable<Window["lintrk"]>;
  lintrk.q = q;
  window.lintrk = lintrk;
  script("https://snap.licdn.com/li.lms-analytics/insight.min.js");
}

/** Lädt alle konfigurierten Tags, falls Einwilligung vorliegt. Mehrfachaufruf ist harmlos. */
export function ladeMarketingTags(): boolean {
  if (geladen) return true;
  if (typeof window === "undefined" || !hasMarketingConsent()) return false;
  const { metaPixelId, googleTagIds, linkedinPartnerId } = MARKETING_TAGS;
  if (metaPixelId) ladeMeta(metaPixelId);
  if (googleTagIds.length) ladeGoogle(googleTagIds);
  if (linkedinPartnerId) ladeLinkedIn(linkedinPartnerId);
  geladen = true;
  return true;
}

export function marketingSeitenaufruf(): void {
  if (!geladen) return;
  window.fbq?.("track", "PageView");
  window.gtag?.("event", "page_view", {
    page_location: window.location.href,
    page_title: document.title,
  });
  // LinkedIn zählt Seitenaufrufe beim Laden selbst; bei Next-Navigation erneut melden
  window.lintrk?.("track");
}

/** Anfrage abgeschickt (Kontakt/Anfrage-Weg). */
export function marketingLead(art: string): void {
  if (!geladen) return;
  window.fbq?.("track", "Lead", { content_name: art });
  window.gtag?.("event", "generate_lead", { lead_art: art });
}
