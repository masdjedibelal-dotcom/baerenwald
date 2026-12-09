"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useCookieConsent } from "@/components/consent/CookieConsentContext";

/**
 * Servus TEO: Besuch über den persönlichen Link einer Akquise-Mail (?t=…).
 * - Ohne Einwilligung: nur ein Signal „Besuch“, Token wird sofort aus der Adresse entfernt, nichts gespeichert.
 * - Mit Statistik-Einwilligung: alle 15 s Lesezeit (nur sichtbarer Tab), Scrolltiefe und gelesene Abschnitte
 *   (≥ 40 % sichtbar für 2 s); Token in sessionStorage, damit Folgeseiten zum selben Besuch zählen.
 */
const SPEICHER = "teo.akq";
const API = "/api/akq/besuch";

type Stand = { t: string; besuch: string | null };

function senden(daten: Record<string, unknown>, beacon = false): Promise<{ besuch?: string | null } | null> {
  const body = JSON.stringify(daten);
  if (beacon && navigator.sendBeacon) {
    navigator.sendBeacon(API, new Blob([body], { type: "application/json" }));
    return Promise.resolve(null);
  }
  return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true })
    .then((r) => (r.status === 200 ? r.json() : null))
    .catch(() => null);
}

export function TeoAkquiseBesuch() {
  const { statisticsEnabled } = useCookieConsent();
  const pathname = usePathname();
  const stand = useRef<Stand | null>(null);

  // Start: Token aus der Adresse (oder mit Einwilligung aus der Sitzung)
  useEffect(() => {
    const url = new URL(window.location.href);
    const t = url.searchParams.get("t");
    if (t) {
      url.searchParams.delete("t");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      stand.current = { t, besuch: null };
      void senden({ t, seite: url.pathname, einwilligung: statisticsEnabled }).then((r) => {
        if (stand.current && r?.besuch) stand.current.besuch = r.besuch;
      });
      return;
    }
    if (!stand.current && statisticsEnabled) {
      try {
        const roh = sessionStorage.getItem(SPEICHER);
        if (roh) stand.current = JSON.parse(roh) as Stand;
      } catch {
        /* ohne Speicher kein Folgeseiten-Bezug */
      }
      if (stand.current?.besuch) void senden({ ...stand.current, seite: pathname, einwilligung: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nur bei Seitenwechsel
  }, [pathname]);

  // Messung nur mit Einwilligung
  useEffect(() => {
    if (!statisticsEnabled || !stand.current) return;
    try {
      sessionStorage.setItem(SPEICHER, JSON.stringify(stand.current));
    } catch {
      /* egal */
    }
    let sekunden = 0;
    let scroll = 0;
    const gesehen = new Set<string>();
    const neu = new Set<string>();
    const timer = new Map<Element, number>();

    const tick = window.setInterval(() => {
      if (document.visibilityState === "visible") sekunden++;
    }, 1000);
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0) scroll = Math.max(scroll, Math.round((window.scrollY / h) * 100));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (eintraege) => {
        for (const e of eintraege) {
          const id = (e.target as HTMLElement).id;
          if (e.isIntersecting) {
            if (!timer.has(e.target))
              timer.set(
                e.target,
                window.setTimeout(() => {
                  if (!gesehen.has(id)) {
                    gesehen.add(id);
                    neu.add(id);
                  }
                }, 2000)
              );
          } else {
            window.clearTimeout(timer.get(e.target));
            timer.delete(e.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));

    const flush = (beacon = false) => {
      const s = stand.current;
      if (!s?.besuch || (!sekunden && !neu.size)) return;
      void senden({ t: s.t, besuch: s.besuch, seite: window.location.pathname, einwilligung: true, sekunden: Math.min(sekunden, 20), scroll, abschnitte: [...neu] }, beacon);
      sekunden = 0;
      neu.clear();
    };
    const iv = window.setInterval(() => flush(), 15000);
    const weg = () => flush(true);
    window.addEventListener("pagehide", weg);
    document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush(true));

    return () => {
      flush(true);
      window.clearInterval(tick);
      window.clearInterval(iv);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", weg);
      io.disconnect();
      timer.forEach((x) => window.clearTimeout(x));
    };
  }, [statisticsEnabled, pathname]);

  return null;
}
